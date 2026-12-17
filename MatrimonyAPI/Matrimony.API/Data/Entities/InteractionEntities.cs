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

[Table("tbl_history", Schema = "jeelakar_jb")]
public sealed class HistoryEntity
{
    private static readonly DateTime LegacyScheduleDefault = new(1900, 1, 1);

    [Key]
    [Column("sno")]
    public int Sno { get; set; }

    [Column("ei")]
    [MaxLength(10)]
    public string Direction { get; set; } = string.Empty;

    [Column("hcf")]
    public short Hcf { get; set; }

    [Column("id")]
    [MaxLength(10)]
    public string ProfileId { get; set; } = string.Empty;

    [Column("consultant")]
    public int Consultant { get; set; }

    [Column("client")]
    [MaxLength(10)]
    public string ClientId { get; set; } = string.Empty;

    [Column("reference1")]
    public int Reference1 { get; set; }

    [Column("reference2")]
    public int Reference2 { get; set; }

    [Column("history1")]
    [MaxLength(1000)]
    public string History1 { get; set; } = string.Empty;

    [Column("history2")]
    [MaxLength(1000)]
    public string History2 { get; set; } = string.Empty;

    [Column("conversation")]
    [MaxLength(1000)]
    public string Conversation { get; set; } = string.Empty;

    [Column("reply")]
    public byte Reply { get; set; }

    [Column("conclusion")]
    public byte Conclusion { get; set; }

    [Column("conclusionCopy")]
    public short ConclusionCopy { get; set; }

    [Column("priority")]
    public short Priority { get; set; }

    [Column("schedule")]
    public DateOnly Schedule { get; set; } = DateOnly.FromDateTime(LegacyScheduleDefault);

    [Column("lcd")]
    public DateTime UpdatedAt { get; set; }

    [Column("pair")]
    [MaxLength(20)]
    public string Pair { get; set; } = string.Empty;
}

[Table("tbl_requests", Schema = "jeelakar_jb")]
public sealed class ProfileRequestEntity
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

    [Column("request")]
    public short RequestType { get; set; }

    [Column("reply")]
    public short Reply { get; set; }

    [Column("cd")]
    public DateTime? CreatedAt { get; set; }

    [Column("ud")]
    public DateTime? UpdatedAt { get; set; }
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
