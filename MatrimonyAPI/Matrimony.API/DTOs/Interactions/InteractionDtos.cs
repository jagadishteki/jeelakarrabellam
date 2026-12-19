using System.ComponentModel.DataAnnotations;
using Matrimony.API.DTOs.Profiles;

namespace Matrimony.API.DTOs.Interactions;

public sealed record InteractionProfileItemDto(
    ProfileSummaryDto Profile,
    DateTime? InteractionDate
);

public sealed record ReportProfileRequestDto(
    [Required, MaxLength(50)] string Type,
    [MaxLength(500)] string? Remark
);
