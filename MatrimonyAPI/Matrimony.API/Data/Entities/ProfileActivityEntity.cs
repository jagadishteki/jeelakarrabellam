using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Matrimony.API.Data.Entities;

[Table("tbl_profileactivity", Schema = "jeelakar_jb")]
public sealed class ProfileActivityEntity
{
    private static readonly DateTime LegacyDefaultDate = new(1900, 1, 1);

    [Key]
    [Column("sno")]
    public int Sno { get; set; }

    [Column("id")]
    [MaxLength(10)]
    public string ProfileId { get; set; } = string.Empty;

    [Column("ipAddress")]
    [MaxLength(15)]
    public string IpAddress { get; set; } = string.Empty;

    [Column("cd")]
    public DateTime CreatedDate { get; set; } = LegacyDefaultDate;

    [Column("login")]
    public DateTime LoginDate { get; set; } = LegacyDefaultDate;

    [Column("md")]
    public DateTime ModifiedDate { get; set; } = LegacyDefaultDate;

    [Column("photo")]
    public DateTime PhotoDate { get; set; } = LegacyDefaultDate;

    [Column("cell")]
    public long Cell { get; set; }

    [Column("email")]
    [MaxLength(50)]
    public string Email { get; set; } = string.Empty;

    [Column("logout")]
    public DateTime LogoutDate { get; set; } = LegacyDefaultDate;
}
