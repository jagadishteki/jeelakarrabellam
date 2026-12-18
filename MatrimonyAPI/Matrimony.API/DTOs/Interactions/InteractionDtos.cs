using System.ComponentModel.DataAnnotations;
using Matrimony.API.DTOs.Profiles;

namespace Matrimony.API.DTOs.Interactions;

public sealed record InteractionProfileItemDto(
    ProfileSummaryDto Profile,
    DateTime? InteractionDate,
    byte? ReplyStatus = null
);

public sealed record ProfileInteractionStatusDto(
    bool IsShortlisted,
    string InterestStatus
);

public sealed record RespondInterestRequestDto(
    [Required, RegularExpression("^(accept|decline)$")] string Action
);

public sealed record ReportProfileRequestDto(
    [Required, MaxLength(50)] string Type,
    [MaxLength(500)] string? Remark
);

public sealed record CreateProfileRequestDto(
    [Range(1, 5)] short RequestType
);

public sealed record ProfileRequestItemDto(
    int Sno,
    string ProfileId,
    string OtherProfileId,
    string OtherName,
    short RequestType,
    string RequestLabel,
    short Reply,
    DateTime? CreatedAt
);
