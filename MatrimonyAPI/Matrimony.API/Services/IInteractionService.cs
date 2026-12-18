using Matrimony.API.DTOs.Interactions;
using Matrimony.API.DTOs.Profiles;

namespace Matrimony.API.Services;

public interface IInteractionService
{
    Task<ProfileInteractionStatusDto> GetInteractionStatusAsync(string myId, string targetId, CancellationToken ct = default);

    Task<IReadOnlyList<InteractionProfileItemDto>> GetShortlistedAsync(string myId, CancellationToken ct = default);
    Task<PagedResultDto<InteractionProfileItemDto>> SearchShortlistedAsync(string myId, SearchProfilesRequestDto request, CancellationToken ct = default);
    Task<(bool Success, string? Error)> AddShortlistAsync(string myId, string myGender, string targetId, CancellationToken ct = default);
    Task<bool> RemoveShortlistAsync(string myId, string targetId, CancellationToken ct = default);

    Task<(bool Success, string Message, string? Error)> ExpressInterestAsync(string myId, string myGender, string targetId, CancellationToken ct = default);
    Task<IReadOnlyList<InteractionProfileItemDto>> GetInterestsAsync(string myId, string box, CancellationToken ct = default);
    Task<(bool Success, string? Error)> RespondInterestAsync(string myId, string targetId, string action, CancellationToken ct = default);

    Task<IReadOnlyList<InteractionProfileItemDto>> GetViewedAsync(string myId, CancellationToken ct = default);
    Task<PagedResultDto<InteractionProfileItemDto>> SearchViewedAsync(string myId, SearchProfilesRequestDto request, CancellationToken ct = default);
    Task<IReadOnlyList<ProfileDetailDto>> CompareProfilesAsync(string myId, string myGender, IReadOnlyList<string> ids, CancellationToken ct = default);

    Task<(bool Success, string? Error)> ReportProfileAsync(string myId, string targetId, ReportProfileRequestDto request, CancellationToken ct = default);

    Task<(bool Success, string? Error)> SendProfileRequestAsync(string myId, string targetId, short requestType, CancellationToken ct = default);
    Task<(IReadOnlyList<ProfileRequestItemDto> Sent, IReadOnlyList<ProfileRequestItemDto> Received)> GetProfileRequestsAsync(string myId, CancellationToken ct = default);
}
