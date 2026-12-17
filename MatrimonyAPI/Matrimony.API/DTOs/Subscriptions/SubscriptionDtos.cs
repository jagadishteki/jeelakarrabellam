namespace Matrimony.API.DTOs.Subscriptions;

public sealed record SubscriptionPlanOptionDto(
    string Code,
    string Name,
    int ProfilesCount,
    decimal PriceInr,
    int ValidityMonths,
    string Description
);

public sealed record SubscriptionStatusDto(
    string ProfileId,
    DateOnly? ActivationDate,
    DateOnly? ExpiryDate,
    int PlanQuota,
    int ViewedCount,
    int RemainingQuota,
    bool IsActive,
    bool IsExpired,
    IReadOnlyList<string> UnlockedProfileIds,
    IReadOnlyList<SubscriptionPlanOptionDto> AvailablePlans
);

public sealed record UnlockedContactDto(
    string ProfileId,
    string SurName,
    string Name,
    string Cell1,
    bool Cell1Verified,
    string Cell2,
    bool Cell2Verified,
    string Phone1,
    string Phone2,
    string Email1,
    bool Email1Verified,
    string Email2,
    bool Email2Verified,
    string Address,
    bool AlreadyUnlocked,
    int RemainingQuota
);

public sealed record HoroscopeCompatibilityDto(
    bool HasStarData,
    bool IsCompatible,
    string? BrideStarPadam,
    string? GroomStarPadam,
    string Message
);
