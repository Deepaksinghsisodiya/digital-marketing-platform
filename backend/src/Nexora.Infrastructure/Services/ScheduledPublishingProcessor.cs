using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Nexora.Application.Common.Interfaces;
using Nexora.Domain.Entities;
using Nexora.Infrastructure.Persistence;

namespace Nexora.Infrastructure.Services;

public sealed class ScheduledPublishingProcessor : IScheduledPublishingProcessor
{
    private readonly AppDbContext _db;
    private readonly ICmsService _cmsService;
    private readonly IConfiguration _configuration;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly ILogger<ScheduledPublishingProcessor> _logger;

    public ScheduledPublishingProcessor(
        AppDbContext db,
        ICmsService cmsService,
        IConfiguration configuration,
        IHttpClientFactory httpClientFactory,
        ILogger<ScheduledPublishingProcessor> logger)
    {
        _db = db;
        _cmsService = cmsService;
        _configuration = configuration;
        _httpClientFactory = httpClientFactory;
        _logger = logger;
    }

    public async Task<int> ProcessScheduledPagesAsync(CancellationToken ct = default)
    {
        int processedCount = 0;
        var now = DateTime.UtcNow;

        // 1. Due scheduled publishes
        var duePublishIds = await _db.Pages
            .AsNoTracking()
            .Where(p => p.ScheduledPublishAtUtc != null && p.ScheduledPublishAtUtc <= now)
            .Select(p => p.Id)
            .ToListAsync(ct);

        foreach (var pageId in duePublishIds)
        {
            try
            {
                var (pubOk, pubErr, _) = await _cmsService.PublishPageAsync(pageId, Guid.Empty, ct);
                var pageEntity = await _db.Pages.FirstOrDefaultAsync(p => p.Id == pageId, ct);
                if (pageEntity != null && pageEntity.ScheduledPublishAtUtc != null)
                {
                    pageEntity.ScheduledPublishAtUtc = null;
                    pageEntity.MarkUpdated();
                    await _db.SaveChangesAsync(ct);
                }

                if (pubOk)
                {
                    processedCount++;
                    _logger.LogInformation("Scheduled publish executed for page {PageId}.", pageId);
                }
                else
                {
                    _logger.LogWarning("Scheduled publish failed for page {PageId}: {Error}", pageId, pubErr);
                }
            }
            catch (DbUpdateConcurrencyException)
            {
                _db.ChangeTracker.Clear();
                _logger.LogDebug("Scheduled publish for page {PageId} was already claimed by another host.", pageId);
            }
        }

        // 2. Due scheduled unpublishes
        var dueUnpublishIds = await _db.Pages
            .AsNoTracking()
            .Where(p => p.ScheduledUnpublishAtUtc != null && p.ScheduledUnpublishAtUtc <= DateTime.UtcNow)
            .Select(p => p.Id)
            .ToListAsync(ct);

        foreach (var pageId in dueUnpublishIds)
        {
            try
            {
                var pageEntity = await _db.Pages.FirstOrDefaultAsync(p => p.Id == pageId, ct);
                if (pageEntity == null || pageEntity.ScheduledUnpublishAtUtc == null)
                {
                    continue;
                }

                pageEntity.Status = PageStatus.Draft;
                pageEntity.ScheduledUnpublishAtUtc = null;
                pageEntity.MarkUpdated();
                await _db.SaveChangesAsync(ct);

                processedCount++;
                _logger.LogInformation("Scheduled unpublish executed for page {PageId} ({Slug}).", pageEntity.Id, pageEntity.Slug);
                TriggerRevalidationWebhook(pageEntity.Slug);
            }
            catch (DbUpdateConcurrencyException)
            {
                _db.ChangeTracker.Clear();
                _logger.LogDebug("Scheduled unpublish for page {PageId} was already claimed by another host.", pageId);
            }
        }

        return processedCount;
    }

    private void TriggerRevalidationWebhook(string slug)
    {
        _ = Task.Run(async () =>
        {
            try
            {
                var websiteUrl = _configuration["Website:Url"] ?? "http://localhost:3000";
                var secret = _configuration["Website:RevalidateSecret"] ?? "nexora_revalidate_secret_dev";
                using var client = _httpClientFactory.CreateClient();
                client.Timeout = TimeSpan.FromSeconds(3);
                var path = "/" + slug.Trim('/');
                var url = $"{websiteUrl.TrimEnd('/')}/api/revalidate?secret={Uri.EscapeDataString(secret)}&tag=cms-pages&path={Uri.EscapeDataString(path)}";
                await client.PostAsync(url, null);
            }
            catch
            {
                // Non-blocking cache revalidation
            }
        });
    }
}
