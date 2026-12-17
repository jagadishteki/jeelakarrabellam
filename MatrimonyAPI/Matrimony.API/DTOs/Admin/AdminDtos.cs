using System.ComponentModel.DataAnnotations;

namespace Matrimony.API.DTOs.Admin;

public sealed record AdminLoginRequestDto(
    [Required] string Username,
    [Required] string Password,
    string? Hsp = null
);

public sealed record AdminUserDto(
    byte Id,
    string Username,
    bool IsMaintenance
);

public sealed record AdminLoginResponseDto(
    string AccessToken,
    DateTimeOffset ExpiresAt,
    AdminUserDto Staff
);

public sealed record PendingProfileDto(
    string Id,
    string SurName,
    string Name,
    string Gender,
    string Cell1,
    string Email1,
    DateTime? CreatedDate,
    bool HasPhoto
);

public sealed record VerifyProfileRequestDto(bool Approved);

public sealed record ActivateSubscriptionRequestDto(
    [Required, MinLength(1)] List<string> ProfileIds,
    [Range(1, 500)] int ProfilesToAdd
);

public sealed record RecentSubscriptionDto(
    string ProfileId,
    DateOnly? ActivationDate,
    DateOnly? ExpiryDate,
    int Plan,
    int Viewed,
    int Rap,
    short Type
);

public sealed record BlocklistEntryDto(int Sno, string Value, string Kind);

public sealed record BlocklistResponseDto(
    IReadOnlyList<BlocklistEntryDto> BlockedNumbers,
    IReadOnlyList<BlocklistEntryDto> BlockedEmails
);

public sealed record BlockActionRequestDto(
    [Required] string Value,
    bool Block
);

public sealed record FeaturedSlotDto(
    short Sno,
    string ProfileId,
    DateOnly? FromDate,
    DateOnly? ToDate
);

public sealed record UpdateFeaturedSlotRequestDto(
    [MaxLength(10)] string ProfileId,
    DateOnly? FromDate,
    DateOnly? ToDate
);

public sealed record SuccessStoryDto(
    int Sno,
    string GroomId,
    string BrideId,
    string District1,
    string District2,
    DateOnly? MarriageDate,
    bool Display
);

public sealed record CreateSuccessStoryRequestDto(
    [Required, MaxLength(10)] string GroomId,
    [Required, MaxLength(10)] string BrideId,
    [MaxLength(25)] string? District1,
    [MaxLength(25)] string? District2,
    DateOnly? MarriageDate,
    bool Display = true
);
