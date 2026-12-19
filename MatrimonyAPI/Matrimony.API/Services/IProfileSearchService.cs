using Matrimony.API.DTOs.Profiles;

namespace Matrimony.API.Services;

public interface IProfileSearchService
{
    Task<FeaturedProfilesResponseDto> GetFeaturedProfilesAsync(CancellationToken ct = default);

    Task<SidebarFeaturedProfilesResponseDto> GetSidebarFeaturedProfilesAsync(
        string? viewerProfileId,
        string? viewerGender,
        string? requestedGender,
        byte? requestedCasteId,
        int limit = 10,
        CancellationToken ct = default);

    Task<PagedResultDto<ProfileSummaryDto>> SearchProfilesAsync(
        SearchProfilesRequestDto request,
        string? viewerGender,
        string? viewerProfileId = null,
        CancellationToken ct = default);

    Task<(ProfileDetailDto? Profile, string? Error, int StatusCode)> GetProfileDetailAsync(
        string targetId,
        string? viewerProfileId,
        string? viewerGender,
        CancellationToken ct = default);

    Task<string?> GetSavedSearchAsync(string profileId, CancellationToken ct = default);

    Task<bool> SaveSearchAsync(string profileId, string searchJson, CancellationToken ct = default);

    Task<(ForwardProfileResponseDto? Response, string? Error, int StatusCode)> ForwardProfileAsync(
        string targetId,
        ForwardProfileRequestDto request,
        CancellationToken ct = default);
}
