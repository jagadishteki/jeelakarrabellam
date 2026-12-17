using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Matrimony.API.Data.Entities;

[Table("tbl_fp", Schema = "jeelakar_jb")]
public sealed class FeaturedProfileSlotEntity
{
    [Key]
    [Column("sno")]
    public short Sno { get; set; }

    [Column("id")]
    [MaxLength(10)]
    public string ProfileId { get; set; } = string.Empty;

    [Column("fd")]
    public DateOnly? FromDate { get; set; }

    [Column("td")]
    public DateOnly? ToDate { get; set; }
}
