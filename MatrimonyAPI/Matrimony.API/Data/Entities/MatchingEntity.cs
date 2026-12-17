using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Matrimony.API.Data.Entities;

[Table("tbl_matching", Schema = "jeelakar_jb")]
public sealed class MatchingEntity
{
    [Column("bride")]
    [MaxLength(5)]
    public string Bride { get; set; } = string.Empty;

    [Column("groom")]
    [MaxLength(5)]
    public string Groom { get; set; } = string.Empty;
}
