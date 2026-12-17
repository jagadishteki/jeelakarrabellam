using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Matrimony.API.Data.Entities;

[Table("tbl_consultants", Schema = "jeelakar_jb")]
public sealed class ConsultantEntity
{
    [Key]
    [Column("id")]
    public byte Id { get; set; }

    [Column("consultant")]
    [MaxLength(20)]
    public string? Username { get; set; }

    [Column("password")]
    [MaxLength(20)]
    public string? LegacyPassword { get; set; }

    [Column("maintenance")]
    [MaxLength(5)]
    public string? Maintenance { get; set; }

    [Column("hsp")]
    [MaxLength(20)]
    public string? Hsp { get; set; }

    [Column("PasswordHash")]
    [MaxLength(255)]
    public string? PasswordHash { get; set; }
}

[Table("tbl_activities", Schema = "jeelakar_jb")]
public sealed class StaffActivityEntity
{
    [Key]
    [Column("sno")]
    public int Sno { get; set; }

    [Column("consultant")]
    public byte ConsultantId { get; set; }

    [Column("ip")]
    [MaxLength(15)]
    public string Ip { get; set; } = string.Empty;

    [Column("sessionId")]
    public string SessionId { get; set; } = string.Empty;

    [Column("time")]
    public DateTime Time { get; set; }

    [Column("viewed")]
    public string Viewed { get; set; } = string.Empty;

    [Column("history")]
    public string History { get; set; } = string.Empty;

    [Column("photoUploaded")]
    public string PhotoUploaded { get; set; } = string.Empty;

    [Column("photoDeleted")]
    public string PhotoDeleted { get; set; } = string.Empty;

    [Column("modified")]
    public string Modified { get; set; } = string.Empty;

    [Column("profileDeleted")]
    public string ProfileDeleted { get; set; } = string.Empty;

    [Column("reason")]
    public string Reason { get; set; } = string.Empty;
}

[Table("tbl_successstories", Schema = "jeelakar_jb")]
public sealed class SuccessStoryEntity
{
    [Key]
    [Column("sno")]
    public int Sno { get; set; }

    [Column("consultant")]
    public short Consultant { get; set; }

    [Column("groomId")]
    [MaxLength(10)]
    public string GroomId { get; set; } = string.Empty;

    [Column("caste1")]
    public short Caste1 { get; set; }

    [Column("party1")]
    public short Party1 { get; set; }

    [Column("pd1")]
    public int Pd1 { get; set; }

    [Column("district1")]
    [MaxLength(25)]
    public string District1 { get; set; } = string.Empty;

    [Column("brideId")]
    [MaxLength(10)]
    public string BrideId { get; set; } = string.Empty;

    [Column("caste2")]
    public short Caste2 { get; set; }

    [Column("party2")]
    public short Party2 { get; set; }

    [Column("pd2")]
    public int Pd2 { get; set; }

    [Column("district2")]
    [MaxLength(25)]
    public string District2 { get; set; } = string.Empty;

    [Column("marriageDate")]
    public DateOnly? MarriageDate { get; set; }

    [Column("display")]
    [MaxLength(5)]
    public string Display { get; set; } = "TRUE";
}
