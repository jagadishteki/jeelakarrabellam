using System.ComponentModel.DataAnnotations;

namespace Matrimony.API.DTOs.Auth;

public sealed record LoginRequestDto(
    [Required] string Identifier,
    [Required] string Password,
    string? ProfileId = null
);

public sealed record LoginProfileChoiceDto(
    string Id,
    string SurName,
    string Name,
    string? CasteName,
    DateTime? CreatedDate,
    bool NeedsProfileCompletion
);

public sealed record AuthenticatedMemberDto(
    string Id,
    string SurName,
    string Name,
    string Gender,
    byte CasteId,
    short ReligionId,
    string Email1,
    string Cell1,
    bool IsVerified,
    bool HasPhoto,
    bool NeedsProfileCompletion,
    DateTime? LastLoginDate
);

public sealed record LoginResponseDto(
    bool RequiresProfileSelection,
    string? AccessToken,
    DateTimeOffset? ExpiresAt,
    AuthenticatedMemberDto? Member,
    IReadOnlyList<LoginProfileChoiceDto>? ProfileChoices
);

public sealed record ForgotPasswordRequestDto(
    [Required] string Identifier
);

public sealed record DevResetHintDto(
    string ProfileId,
    string Name,
    string ResetToken
);

public sealed record ForgotPasswordResponseDto(
    string Message,
    IReadOnlyList<DevResetHintDto>? DevHints = null
);

public sealed record ResetPasswordRequestDto(
    [Required] string ProfileId,
    [Required] string Token,
    [Required, MinLength(6), MaxLength(64)] string NewPassword
);

public sealed record ChangePasswordRequestDto(
    [Required] string CurrentPassword,
    [Required, MinLength(6), MaxLength(64)] string NewPassword
);
