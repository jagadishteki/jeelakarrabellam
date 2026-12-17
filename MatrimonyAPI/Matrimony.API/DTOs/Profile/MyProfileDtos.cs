using System.ComponentModel.DataAnnotations;

namespace Matrimony.API.DTOs.Profile;

public sealed record MyProfileDto(
    string Id,
    string SurName,
    string Name,
    string Gender,
    short MaritalStatusId,
    short ChildrenCount,
    string ChildrenDetails,
    short HeightId,
    string Weight,
    short ComplexionId,
    short BodyTypeId,
    short PhysicalStatus,
    string PhcDetails,
    DateOnly? Dob,
    string BirthTime,
    string BirthPlace,
    string BirthDistrict,
    string BirthState,
    string BirthCountry,
    short StarId,
    string Padam,
    short RasiId,
    string BirthDetailsNote,
    short ReligionId,
    byte CasteId,
    string SubCaste,
    string Gothram,
    string Ug,
    byte QualificationId,
    string QualificationDetail,
    byte OccupationId,
    string OccupationDetail,
    short WorkingPlaceId,
    int Income,
    string OfficeAddress,
    string OfficeCity,
    string OfficeDistrict,
    string OfficeState,
    string OfficeCountry,
    string AboutYourself,
    short NativeDistrictId,
    short ForeignInterest,
    string Requirements,
    string FatherName,
    string FatherOccupation,
    string FatherOccupationAddress,
    string MotherName,
    string MotherOccupation,
    string MotherOccupationAddress,
    short BrothersCount,
    short BrothersMarriedCount,
    short SistersCount,
    short SistersMarriedCount,
    string FamilyDetails,
    decimal PropertyValue,
    string Properties,
    string Address,
    string City,
    string District,
    string State,
    string Country,
    string Phone1,
    string Phone2,
    string Cell1,
    string Cell2,
    string Email1,
    string Email2,
    bool Cell1Verified,
    bool Cell2Verified,
    bool Email1Verified,
    bool Email2Verified,
    short PostedById,
    bool IsVerified,
    bool IsHidden,
    bool IsContactVisible,
    string PhotoPassword,
    bool HasPhoto,
    DateTime? CreatedDate,
    IReadOnlyList<PhotoItemDto> Photos
);

public sealed record UpdateMyProfileRequestDto(
    [Required, MaxLength(25)] string SurName,
    [Required, MaxLength(50)] string Name,
    [RegularExpression("^(M|F)$")] string? Gender,
    [Range(1, 20)] short MaritalStatusId,
    [Range(0, 20)] short ChildrenCount,
    [MaxLength(500)] string? ChildrenDetails,
    [Range(1, 200)] short HeightId,
    [MaxLength(2)] string? Weight,
    [Range(1, 20)] short ComplexionId,
    [Range(1, 20)] short BodyTypeId,
    [Range(0, 2)] short PhysicalStatus,
    [MaxLength(500)] string? PhcDetails,
    [Required] DateOnly Dob,
    [MaxLength(10)] string? BirthTime,
    [MaxLength(50)] string? BirthPlace,
    [MaxLength(25)] string? BirthDistrict,
    [MaxLength(25)] string? BirthState,
    [MaxLength(25)] string? BirthCountry,
    short StarId,
    [MaxLength(1)] string? Padam,
    short RasiId,
    [MaxLength(100)] string? BirthDetailsNote,
    [Range(1, 50)] short ReligionId,
    [Range(1, 255)] byte CasteId,
    [MaxLength(25)] string? SubCaste,
    [MaxLength(25)] string? Gothram,
    [MaxLength(25)] string? Ug,
    [Range(1, 255)] byte QualificationId,
    [MaxLength(50)] string? QualificationDetail,
    [Range(1, 255)] byte OccupationId,
    [MaxLength(50)] string? OccupationDetail,
    [Range(0, 1)] short WorkingPlaceId,
    [Range(0, int.MaxValue)] int Income,
    [MaxLength(150)] string? OfficeAddress,
    [MaxLength(25)] string? OfficeCity,
    [MaxLength(25)] string? OfficeDistrict,
    [MaxLength(25)] string? OfficeState,
    [MaxLength(25)] string? OfficeCountry,
    [MaxLength(250)] string? AboutYourself,
    [Range(1, 500)] short NativeDistrictId,
    [Range(0, 1)] short ForeignInterest,
    [MaxLength(150)] string? Requirements,
    [MaxLength(50)] string? FatherName,
    [MaxLength(25)] string? FatherOccupation,
    [MaxLength(100)] string? FatherOccupationAddress,
    [MaxLength(50)] string? MotherName,
    [MaxLength(25)] string? MotherOccupation,
    [MaxLength(100)] string? MotherOccupationAddress,
    [Range(0, 20)] short BrothersCount,
    [Range(0, 20)] short BrothersMarriedCount,
    [Range(0, 20)] short SistersCount,
    [Range(0, 20)] short SistersMarriedCount,
    [MaxLength(1000)] string? FamilyDetails,
    [Range(0, 99999)] decimal PropertyValue,
    [RegularExpression("^(lakhs|crores)$")] string PropertyUnit,
    [MaxLength(250)] string? Properties,
    [MaxLength(250)] string? Address,
    [Required, MaxLength(25)] string City,
    [Required, MaxLength(25)] string District,
    [Required, MaxLength(25)] string State,
    [Required, MaxLength(25)] string Country,
    [MaxLength(50)] string? Phone1,
    [MaxLength(50)] string? Phone2,
    [Range(1, 20)] short PostedById
);

public sealed record PhotoItemDto(
    string FileName,
    string Url
);

public sealed record UpdatePrivacyRequestDto(
    bool IsHidden,
    bool IsContactVisible
);

public sealed record UpdatePhotoPasswordRequestDto(
    [MaxLength(25)] string? PhotoPassword
);

public sealed record SendVerificationRequestDto(
    [Range(1, 2)] short Slot
);

public sealed record SendVerificationResponseDto(
    string Message,
    bool Delivered,
    string? DevVerificationToken = null,
    string? DevVerificationUrl = null
);

public sealed record ConfirmEmailVerificationRequestDto(
    [Required, MaxLength(10)] string ProfileId,
    [Range(1, 2)] short Slot,
    [Required, MaxLength(64)] string Code
);

public sealed record ConfirmMobileOtpRequestDto(
    [Range(1, 2)] short Slot,
    [Required, RegularExpression("^\\d{6}$")] string Otp
);
