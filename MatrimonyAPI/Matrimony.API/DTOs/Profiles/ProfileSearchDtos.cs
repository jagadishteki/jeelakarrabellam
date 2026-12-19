using System.ComponentModel.DataAnnotations;

namespace Matrimony.API.DTOs.Profiles;

public sealed record ProfileSummaryDto(
    string Id,
    string SurName,
    string Name,
    string Gender,
    int? AgeYears,
    DateOnly? Dob,
    string? MaritalStatus,
    string? Height,
    string? Caste,
    string? SubCaste,
    string? Gothram,
    string? Star,
    string? Padam,
    string? Qualification,
    string? Occupation,
    int Income,
    string? City,
    string? NativeDistrict,
    bool HasPhoto,
    bool IsPhotoProtected,
    string? ThumbnailUrl,
    IReadOnlyList<string> PhotoUrls,
    bool IsUnlocked = false
);

public sealed record FeaturedProfilesResponseDto(
    IReadOnlyList<ProfileSummaryDto> Brides,
    IReadOnlyList<ProfileSummaryDto> Grooms
);

public sealed record SidebarFeaturedProfilesResponseDto(
    string Title,
    bool IsRecentlyLoggedFallback,
    IReadOnlyList<ProfileSummaryDto> Items
);

public sealed record SearchProfilesRequestDto(
    string? ProfileId = null,
    string? Gender = null,
    short? ReligionId = null,
    byte? CasteId = null,
    int? AgeFrom = null,
    int? AgeTo = null,
    short? HeightFrom = null,
    short? HeightTo = null,
    List<short>? MaritalStatusIds = null,
    List<byte>? QualificationIds = null,
    List<byte>? OccupationIds = null,
    List<short>? NativeDistrictIds = null,
    short? WorkingPlaceId = null,
    short? ForeignInterest = null,
    int? IncomeFrom = null,
    int? IncomeTo = null,
    bool? HasPhoto = null,
    string? City = null,
    string Order = "desc",
    int Page = 1,
    int PageSize = 12
);

public sealed record PagedResultDto<T>(
    IReadOnlyList<T> Items,
    int TotalCount,
    int Page,
    int PageSize,
    int TotalPages
);

public sealed record ProfileDetailDto(
    string Id,
    string SurName,
    string Name,
    string Gender,
    string? MaritalStatus,
    short ChildrenCount,
    string ChildrenDetails,
    string? Height,
    string Weight,
    string? Complexion,
    string? BodyType,
    string PhysicalStatusLabel,
    string PhcDetails,
    DateOnly? Dob,
    int? AgeYears,
    string BirthTime,
    string BirthPlace,
    string BirthDistrict,
    string BirthState,
    string BirthCountry,
    string? Star,
    string Padam,
    string? Rasi,
    string BirthDetailsNote,
    string? Religion,
    string? Caste,
    string SubCaste,
    string Gothram,
    string Ug,
    string? Qualification,
    string QualificationDetail,
    string? Occupation,
    string OccupationDetail,
    string WorkingPlaceLabel,
    int Income,
    string OfficeCity,
    string OfficeDistrict,
    string OfficeState,
    string OfficeCountry,
    string AboutYourself,
    string Requirements,
    string? NativeDistrict,
    string? Region,
    bool ForeignInterest,
    string FatherName,
    string FatherOccupation,
    string MotherName,
    string MotherOccupation,
    short BrothersCount,
    short BrothersMarriedCount,
    short SistersCount,
    short SistersMarriedCount,
    string FamilyDetails,
    decimal PropertyValue,
    string Properties,
    string City,
    string District,
    string State,
    string Country,
    bool IsVerified,
    bool HasPhoto,
    bool IsPhotoProtected,
    IReadOnlyList<string> PhotoUrls,
    string? ThumbnailUrl = null
);

public sealed record SavedSearchDto(string SearchJson);

public sealed record ForwardProfileRequestDto(
    [Required, MaxLength(80)] string SenderName,
    [Required, MaxLength(20)] string SenderPhone,
    [Required, MaxLength(80)] string FriendName,
    [Required, EmailAddress, MaxLength(100)] string FriendEmail,
    [Required, MaxLength(40)] string Relation
);

public sealed record ForwardProfileResponseDto(
    string Message,
    bool Delivered
);
