using Matrimony.API.DTOs.Admin;

namespace Matrimony.API.Services;

public interface IAdminService
{
    Task<AdminLoginResponseDto?> LoginAsync(AdminLoginRequestDto request, string ipAddress, CancellationToken ct = default);

    Task<IReadOnlyList<PendingProfileDto>> GetPendingVerificationAsync(CancellationToken ct = default);
    Task<bool> VerifyProfileAsync(string profileId, bool approved, CancellationToken ct = default);

    Task<IReadOnlyList<RecentSubscriptionDto>> GetRecentSubscriptionsAsync(CancellationToken ct = default);
    Task<(int UpdatedCount, IReadOnlyList<string> NotFoundIds)> ActivateSubscriptionsAsync(
        ActivateSubscriptionRequestDto request,
        CancellationToken ct = default);

    Task<BlocklistResponseDto> GetBlocklistAsync(CancellationToken ct = default);
    Task<(bool Success, string Message)> UpdateBlocklistAsync(BlockActionRequestDto request, CancellationToken ct = default);

    Task<IReadOnlyList<FeaturedSlotDto>> GetFeaturedSlotsAsync(CancellationToken ct = default);
    Task<bool> UpdateFeaturedSlotAsync(short sno, UpdateFeaturedSlotRequestDto request, CancellationToken ct = default);

    Task<IReadOnlyList<SuccessStoryDto>> GetSuccessStoriesAsync(bool onlyDisplayed, CancellationToken ct = default);
    Task<SuccessStoryDto> CreateSuccessStoryAsync(byte staffId, CreateSuccessStoryRequestDto request, CancellationToken ct = default);
    Task<bool> ToggleSuccessStoryAsync(int sno, bool display, CancellationToken ct = default);
}
