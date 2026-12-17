using Matrimony.API.DTOs.Subscriptions;

namespace Matrimony.API.Services;

public interface ISubscriptionService
{
    Task<SubscriptionStatusDto> GetMySubscriptionAsync(string profileId, CancellationToken ct = default);

    Task<(UnlockedContactDto? Contact, string? Error, int StatusCode)> UnlockContactAsync(
        string myId,
        string myGender,
        string targetId,
        CancellationToken ct = default);

    Task<HoroscopeCompatibilityDto> CheckCompatibilityAsync(
        string myId,
        string targetId,
        CancellationToken ct = default);
}
