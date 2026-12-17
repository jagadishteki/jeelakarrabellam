using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Matrimony.API.Data.Entities;

[Table("tbl_profiles", Schema = "jeelakar_jb")]
public sealed class ProfileEntity
{
    [Key]
    [Column("sno")]
    public int Sno { get; set; }

    [Column("idNo")]
    public int IdNo { get; set; }

    [Column("id")]
    [MaxLength(10)]
    public string Id { get; set; } = string.Empty;

    [Column("consultant")]
    public short Consultant { get; set; }

    [Column("sn")]
    [MaxLength(25)]
    public string SurName { get; set; } = string.Empty;

    [Column("name")]
    [MaxLength(50)]
    public string Name { get; set; } = string.Empty;

    [Column("gender")]
    [MaxLength(1)]
    public string Gender { get; set; } = string.Empty;

    [Column("ms")]
    public short MaritalStatusId { get; set; }

    [Column("ncld")]
    public short ChildrenCount { get; set; }

    [Column("cdt")]
    [MaxLength(500)]
    public string ChildrenDetails { get; set; } = string.Empty;

    [Column("height")]
    public short HeightId { get; set; }

    [Column("weight")]
    [MaxLength(2)]
    public string Weight { get; set; } = string.Empty;

    [Column("complexion")]
    public short ComplexionId { get; set; }

    [Column("bodyType")]
    public short BodyTypeId { get; set; }

    [Column("ps")]
    public short PhysicalStatus { get; set; }

    [Column("diphc")]
    [MaxLength(500)]
    public string PhcDetails { get; set; } = string.Empty;

    [Column("dob")]
    public DateOnly? Dob { get; set; }

    [Column("time")]
    [MaxLength(10)]
    public string BirthTime { get; set; } = string.Empty;

    [Column("bctv")]
    [MaxLength(50)]
    public string BirthPlace { get; set; } = string.Empty;

    [Column("bDistrict")]
    [MaxLength(25)]
    public string BirthDistrict { get; set; } = string.Empty;

    [Column("bState")]
    [MaxLength(25)]
    public string BirthState { get; set; } = string.Empty;

    [Column("bCountry")]
    [MaxLength(25)]
    public string BirthCountry { get; set; } = string.Empty;

    [Column("star")]
    public short StarId { get; set; }

    [Column("padam")]
    [MaxLength(1)]
    public string Padam { get; set; } = string.Empty;

    [Column("starPadam")]
    [MaxLength(4)]
    public string StarPadam { get; set; } = string.Empty;

    [Column("rasi")]
    public short RasiId { get; set; }

    [Column("bd")]
    [MaxLength(100)]
    public string BirthDetailsNote { get; set; } = string.Empty;

    [Column("rid")]
    public short ReligionId { get; set; }

    [Column("caste")]
    public byte CasteId { get; set; }

    [Column("subCaste")]
    [MaxLength(25)]
    public string SubCaste { get; set; } = string.Empty;

    [Column("gothram")]
    [MaxLength(25)]
    public string Gothram { get; set; } = string.Empty;

    [Column("ug")]
    [MaxLength(25)]
    public string Ug { get; set; } = string.Empty;

    [Column("qualification")]
    public byte QualificationId { get; set; }

    [Column("qid")]
    [MaxLength(50)]
    public string QualificationDetail { get; set; } = string.Empty;

    [Column("occupation")]
    public byte OccupationId { get; set; }

    [Column("wp")]
    public short WorkingPlaceId { get; set; }

    [Column("oid")]
    [MaxLength(50)]
    public string? OccupationDetail { get; set; }

    [Column("income")]
    public int Income { get; set; }

    [Column("oa")]
    [MaxLength(150)]
    public string OfficeAddress { get; set; } = string.Empty;

    [Column("octv")]
    [MaxLength(25)]
    public string OfficeCity { get; set; } = string.Empty;

    [Column("oDistrict")]
    [MaxLength(25)]
    public string OfficeDistrict { get; set; } = string.Empty;

    [Column("oState")]
    [MaxLength(25)]
    public string OfficeState { get; set; } = string.Empty;

    [Column("oCountry")]
    [MaxLength(25)]
    public string OfficeCountry { get; set; } = string.Empty;

    [Column("aboutYs")]
    [MaxLength(250)]
    public string AboutYourself { get; set; } = string.Empty;

    [Column("fName")]
    [MaxLength(50)]
    public string FatherName { get; set; } = string.Empty;

    [Column("fo")]
    [MaxLength(25)]
    public string FatherOccupation { get; set; } = string.Empty;

    [Column("foa")]
    [MaxLength(100)]
    public string FatherOccupationAddress { get; set; } = string.Empty;

    [Column("mName")]
    [MaxLength(50)]
    public string MotherName { get; set; } = string.Empty;

    [Column("mo")]
    [MaxLength(25)]
    public string MotherOccupation { get; set; } = string.Empty;

    [Column("moa")]
    [MaxLength(100)]
    public string MotherOccupationAddress { get; set; } = string.Empty;

    [Column("nob")]
    public short BrothersCount { get; set; }

    [Column("nobm")]
    public short BrothersMarriedCount { get; set; }

    [Column("nos")]
    public short SistersCount { get; set; }

    [Column("nosm")]
    public short SistersMarriedCount { get; set; }

    [Column("native")]
    public short NativeDistrictId { get; set; }

    [Column("region")]
    public short RegionId { get; set; }

    [Column("fd")]
    [MaxLength(1000)]
    public string FamilyDetails { get; set; } = string.Empty;

    [Column("pv", TypeName = "decimal(5, 2)")]
    public decimal PropertyValue { get; set; }

    [Column("properties")]
    [MaxLength(250)]
    public string Properties { get; set; } = string.Empty;

    [Column("requirements")]
    [MaxLength(150)]
    public string Requirements { get; set; } = string.Empty;

    [Column("foriegn")]
    public short ForeignInterest { get; set; }

    [Column("address")]
    [MaxLength(250)]
    public string Address { get; set; } = string.Empty;

    [Column("ctv")]
    [MaxLength(25)]
    public string City { get; set; } = string.Empty;

    [Column("district")]
    [MaxLength(25)]
    public string District { get; set; } = string.Empty;

    [Column("state")]
    [MaxLength(25)]
    public string State { get; set; } = string.Empty;

    [Column("country")]
    [MaxLength(25)]
    public string Country { get; set; } = string.Empty;

    [Column("cell1")]
    [MaxLength(100)]
    public string Cell1 { get; set; } = string.Empty;

    [Column("c1v")]
    public short Cell1Verified { get; set; }

    [Column("cell2")]
    [MaxLength(100)]
    public string Cell2 { get; set; } = string.Empty;

    [Column("c2v")]
    public short Cell2Verified { get; set; }

    [Column("phone1")]
    [MaxLength(50)]
    public string Phone1 { get; set; } = string.Empty;

    [Column("phone2")]
    [MaxLength(50)]
    public string Phone2 { get; set; } = string.Empty;

    [Column("email1")]
    [MaxLength(50)]
    public string Email1 { get; set; } = string.Empty;

    [Column("e1v")]
    public short Email1Verified { get; set; }

    [Column("email2")]
    [MaxLength(50)]
    public string Email2 { get; set; } = string.Empty;

    [Column("e2v")]
    public short Email2Verified { get; set; }

    [Column("password")]
    [MaxLength(25)]
    public string LegacyPassword { get; set; } = string.Empty;

    [Column("posted")]
    public short PostedById { get; set; }

    [Column("contacted")]
    public short Contacted { get; set; }

    [Column("cntDate")]
    public DateTime? ContactedDate { get; set; }

    [Column("party")]
    public short Party { get; set; }

    [Column("pd")]
    public byte Paid { get; set; }

    [Column("cmbPd")]
    public int CmbPd { get; set; }

    [Column("savedSearch")]
    [MaxLength(1000)]
    public string SavedSearch { get; set; } = string.Empty;

    [Column("selfLogin")]
    public short SelfLogin { get; set; }

    [Column("source")]
    public byte Source { get; set; }

    [Column("edition")]
    [MaxLength(10)]
    public string Edition { get; set; } = string.Empty;

    [Column("photo")]
    public short HasPhoto { get; set; }

    [Column("fp")]
    public short Featured { get; set; }

    [Column("photoPassword")]
    [MaxLength(25)]
    public string PhotoPassword { get; set; } = string.Empty;

    [Column("open")]
    public short Open { get; set; }

    [Column("cd")]
    public DateTime? CreatedDate { get; set; }

    [Column("login")]
    public DateTime? LastLoginDate { get; set; }

    [Column("md")]
    public DateTime? ModifiedDate { get; set; }

    [Column("google")]
    public short Google { get; set; }

    [Column("ipAddress")]
    [MaxLength(15)]
    public string IpAddress { get; set; } = string.Empty;

    [Column("hide")]
    [MaxLength(5)]
    public string Hide { get; set; } = "FALSE";

    [Column("verification")]
    [MaxLength(5)]
    public string Verification { get; set; } = "FALSE";

    [Column("suspend")]
    public short Suspend { get; set; }

    [Column("activation")]
    [MaxLength(5)]
    public string Activation { get; set; } = "TRUE";

    [Column("timestamp")]
    public DateTime? Timestamp { get; set; }

    [Column("PasswordHash")]
    [MaxLength(255)]
    public string? PasswordHash { get; set; }

    [Column("ResetTokenHash")]
    [MaxLength(128)]
    public string? ResetTokenHash { get; set; }

    [Column("ResetTokenExpiresAt")]
    public DateTime? ResetTokenExpiresAt { get; set; }
}
