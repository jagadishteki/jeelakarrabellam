using System.ComponentModel.DataAnnotations;
using Matrimony.API.DTOs.Auth;

namespace Matrimony.API.DTOs.Registration;

public sealed record RegisterStep1RequestDto(
    [Required, MaxLength(25)] string SurName,
    [Required, MaxLength(50)] string Name,
    [EmailAddress, MaxLength(50)] string? Email1,
    [Required, RegularExpression(@"^\d{10}$", ErrorMessage = "Mobile number must be 10 digits.")] string Cell1,
    [Required, MinLength(5), MaxLength(64)] string Password,
    [Range(1, 20)] short PostedById
);

public sealed record RegisterStep1ResponseDto(
    string ProfileId,
    string AccessToken,
    DateTimeOffset ExpiresAt,
    AuthenticatedMemberDto Member
);

public sealed record RegisterStep2RequestDto(
    [Required, RegularExpression("^(M|F)$")] string Gender,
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
    [MaxLength(150)] string? Requirements
);

public sealed record RegisterStep2ResponseDto(
    string AccessToken,
    DateTimeOffset ExpiresAt,
    AuthenticatedMemberDto Member
);

public sealed record RegisterStep3RequestDto(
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
    [RegularExpression(@"^$|^\d{10}$", ErrorMessage = "Alternate mobile must be 10 digits.")] string? Cell2,
    [MaxLength(50)] string? Phone1,
    [MaxLength(50)] string? Phone2,
    [MaxLength(50)] string? Email2
);
