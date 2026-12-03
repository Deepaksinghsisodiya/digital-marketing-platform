namespace Nexora.Application.Common.Interfaces;

public interface IScheduledPublishingProcessor
{
    Task<int> ProcessScheduledPagesAsync(CancellationToken ct = default);
}
