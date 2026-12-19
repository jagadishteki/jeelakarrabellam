using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Matrimony.API.Data.Entities;

[Table("tbl_shortlisted", Schema = "jeelakar_jb")]
public sealed class ShortlistedEntity
{
    [Key]
    [Column("sno")]
    public int Sno { get; set; }

    [Column("id")]
    [MaxLength(10)]
    public string ProfileId { get; set; } = string.Empty;

    [Column("idAct")]
    public short IdActive { get; set; } = 1;

    [Column("client")]
    [MaxLength(10)]
    public string ClientId { get; set; } = string.Empty;

    [Column("clientAct")]
    public short ClientActive { get; set; } = 1;

    [Column("lcd")]
    public DateTime CreatedAt { get; set; }
}

[Table("tbl_viewed", Schema = "jeelakar_jb")]
public sealed class ViewedProfileEntity
{
    [Key]
    [Column("sno")]
    public int Sno { get; set; }

    [Column("id")]
    [MaxLength(10)]
    public string ProfileId { get; set; } = string.Empty;

    [Column("client")]
    [MaxLength(10)]
    public string ClientId { get; set; } = string.Empty;

    [Column("lcd")]
    public DateTime ViewedAt { get; set; }
}

[Table("tbl_gotmarried", Schema = "jeelakar_jb")]
public sealed class ProfileReportEntity
{
    [Key]
    [Column("sno")]
    public int Sno { get; set; }

    [Column("consultant")]
    public short Consultant { get; set; }

    [Column("id")]
    [MaxLength(10)]
    public string ProfileId { get; set; } = string.Empty;

    [Column("client")]
    [MaxLength(10)]
    public string ClientId { get; set; } = string.Empty;

    [Column("type")]
    public string Type { get; set; } = string.Empty;

    [Column("conversation")]
    public string Conversation { get; set; } = string.Empty;

    [Column("remark")]
    public string Remark { get; set; } = string.Empty;

    [Column("date")]
    public DateTime ReportedAt { get; set; }

    [Column("checked")]
    public short Checked { get; set; }
}
