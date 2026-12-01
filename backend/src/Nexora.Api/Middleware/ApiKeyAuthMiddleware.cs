using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Nexora.Domain.Constants;
using Nexora.Infrastructure.Persistence;

namespace Nexora.Api.Middleware;

public sealed class ApiKeyAuthMiddleware
{
    private readonly RequestDelegate _next;

    public ApiKeyAuthMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context, AppDbContext db)
    {
        if (context.User.Identity?.IsAuthenticated == true)
        {
            await _next(context);
            return;
        }

        string? rawKey = context.Request.Headers["X-Api-Key"].FirstOrDefault();
        if (string.IsNullOrWhiteSpace(rawKey))
        {
            var authHeader = context.Request.Headers.Authorization.FirstOrDefault();
            if (!string.IsNullOrWhiteSpace(authHeader) &&
                authHeader.StartsWith("Bearer nxk_", StringComparison.OrdinalIgnoreCase))
            {
                rawKey = authHeader["Bearer ".Length..].Trim();
            }
        }

        if (!string.IsNullOrWhiteSpace(rawKey) && rawKey.StartsWith("nxk_", StringComparison.Ordinal))
        {
            var hash = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(rawKey))).ToLowerInvariant();
            var keyEntity = await db.ApiKeys
                .FirstOrDefaultAsync(k => k.KeyHash == hash && k.RevokedAtUtc == null, context.RequestAborted);

            if (keyEntity != null)
            {
                keyEntity.LastUsedAtUtc = DateTime.UtcNow;
                await db.SaveChangesAsync(context.RequestAborted);

                var claims = new List<Claim>
                {
                    new(ClaimTypes.NameIdentifier, keyEntity.CreatedByUserId.ToString()),
                    new(ClaimTypes.Name, $"ApiKey:{keyEntity.Name}"),
                    new("api_key_id", keyEntity.Id.ToString()),
                };

                foreach (var perm in MapScopesToPermissions(keyEntity.Scopes))
                {
                    claims.Add(new Claim("permission", perm));
                }

                var identity = new ClaimsIdentity(claims, "ApiKey");
                context.User = new ClaimsPrincipal(identity);
            }
        }

        await _next(context);
    }

    private static IEnumerable<string> MapScopesToPermissions(string scopesRaw)
    {
        var scopes = scopesRaw
            .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Select(s => s.ToLowerInvariant())
            .ToHashSet();

        if (scopes.Contains("*") || scopes.Contains("admin"))
        {
            return Permissions.All;
        }

        var result = new HashSet<string>(StringComparer.Ordinal);
        if (scopes.Contains("leads:read")) result.Add(Permissions.LeadsView);
        if (scopes.Contains("leads:write"))
        {
            result.Add(Permissions.LeadsView);
            result.Add(Permissions.LeadsManage);
            result.Add(Permissions.LeadsExport);
        }
        if (scopes.Contains("cms:read")) result.Add(Permissions.PagesView);
        if (scopes.Contains("cms:write"))
        {
            result.Add(Permissions.PagesView);
            result.Add(Permissions.PagesEdit);
            result.Add(Permissions.PagesPublish);
        }
        if (scopes.Contains("clients:read")) result.Add(Permissions.ClientsView);
        if (scopes.Contains("clients:write"))
        {
            result.Add(Permissions.ClientsView);
            result.Add(Permissions.ClientsManage);
        }
        if (scopes.Contains("settings:read")) result.Add(Permissions.SettingsView);
        if (scopes.Contains("settings:write"))
        {
            result.Add(Permissions.SettingsView);
            result.Add(Permissions.SettingsManage);
        }

        return result;
    }
}
