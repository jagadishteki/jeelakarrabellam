using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Matrimony.API.Data.Entities;

[Table("tbl_blockednos", Schema = "jeelakar_jb")]
public sealed class BlockedNoEntity
{
    [Key]
    [Column("sno")]
    public int Sno { get; set; }

    [Column("cell")]
    public long Cell { get; set; }
}

[Table("tbl_blockedemails", Schema = "jeelakar_jb")]
public sealed class BlockedEmailEntity
{
    [Key]
    [Column("sno")]
    public int Sno { get; set; }

    [Column("email")]
    [MaxLength(50)]
    public string? Email { get; set; }
}

[Table("tbl_subscription", Schema = "jeelakar_jb")]
public sealed class SubscriptionEntity
{
    [Key]
    [Column("sno")]
    public int Sno { get; set; }

    [Column("id")]
    [MaxLength(10)]
    public string ProfileId { get; set; } = string.Empty;

    [Column("ad")]
    public DateOnly? ActivationDate { get; set; }

    [Column("plan")]
    public int Plan { get; set; }

    [Column("vp")]
    public int ViewedProfiles { get; set; }

    [Column("ed")]
    public DateOnly? ExpiryDate { get; set; }

    [Column("rap")]
    public int Rap { get; set; }

    [Column("vpids")]
    public string ViewedProfileIds { get; set; } = string.Empty;

    [Column("orderid")]
    public int OrderId { get; set; }

    [Column("type")]
    public short Type { get; set; }
}

[Table("tbl_emailverification", Schema = "jeelakar_jb")]
public sealed class EmailVerificationEntity
{
    [Key]
    [Column("sno")]
    public int Sno { get; set; }

    [Column("id")]
    [MaxLength(10)]
    public string ProfileId { get; set; } = string.Empty;

    [Column("email")]
    [MaxLength(50)]
    public string Email { get; set; } = string.Empty;

    [Column("no")]
    public short EmailNumber { get; set; }

    [Column("code")]
    [MaxLength(50)]
    public string Code { get; set; } = string.Empty;

    [Column("type")]
    [MaxLength(10)]
    public string Type { get; set; } = string.Empty;

    [Column("datetime")]
    public DateTime? CreatedAt { get; set; }
}
