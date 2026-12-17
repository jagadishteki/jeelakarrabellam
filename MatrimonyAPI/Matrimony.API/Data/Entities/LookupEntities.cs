using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Matrimony.API.Data.Entities;

[Table("tbl_religions", Schema = "jeelakar_jb")]
public sealed class ReligionEntity
{
    [Key]
    [Column("id")]
    public short Id { get; set; }

    [Column("religion")]
    public string Name { get; set; } = string.Empty;
}

[Table("tbl_castes", Schema = "jeelakar_jb")]
public sealed class CasteEntity
{
    [Key]
    [Column("id")]
    public byte Id { get; set; }

    [Column("rid")]
    public short ReligionId { get; set; }

    [Column("caste")]
    public string Name { get; set; } = string.Empty;
}

[Table("tbl_gothrams", Schema = "jeelakar_jb")]
public sealed class GothramEntity
{
    [Key]
    [Column("id")]
    public byte Id { get; set; }

    [Column("casteId")]
    public byte CasteId { get; set; }

    [Column("gothram")]
    public string Name { get; set; } = string.Empty;
}

[Table("tbl_stars", Schema = "jeelakar_jb")]
public sealed class StarEntity
{
    [Key]
    [Column("id")]
    public byte Id { get; set; }

    [Column("star")]
    public string Name { get; set; } = string.Empty;
}

[Table("tbl_padam", Schema = "jeelakar_jb")]
public sealed class PadamEntity
{
    [Key]
    [Column("id")]
    public byte Id { get; set; }

    [Column("padam")]
    public byte Value { get; set; }
}

[Table("tbl_rasi", Schema = "jeelakar_jb")]
public sealed class RasiEntity
{
    [Key]
    [Column("id")]
    public byte Id { get; set; }

    [Column("rasi")]
    public string Name { get; set; } = string.Empty;
}

[Table("tbl_height", Schema = "jeelakar_jb")]
public sealed class HeightEntity
{
    [Key]
    [Column("id")]
    public byte Id { get; set; }

    [Column("height")]
    public string Label { get; set; } = string.Empty;
}

[Table("tbl_complexions", Schema = "jeelakar_jb")]
public sealed class ComplexionEntity
{
    [Key]
    [Column("id")]
    public byte Id { get; set; }

    [Column("complexion")]
    public string Name { get; set; } = string.Empty;
}

[Table("tbl_bodytypes", Schema = "jeelakar_jb")]
public sealed class BodyTypeEntity
{
    [Key]
    [Column("id")]
    public byte Id { get; set; }

    [Column("bodyType")]
    public string Name { get; set; } = string.Empty;
}

[Table("tbl_ms", Schema = "jeelakar_jb")]
public sealed class MaritalStatusEntity
{
    [Key]
    [Column("id")]
    public byte Id { get; set; }

    [Column("ms")]
    public string Name { get; set; } = string.Empty;
}

[Table("tbl_qualifications", Schema = "jeelakar_jb")]
public sealed class QualificationEntity
{
    [Key]
    [Column("id")]
    public byte Id { get; set; }

    [Column("qualification")]
    public string Name { get; set; } = string.Empty;
}

[Table("tbl_occupations", Schema = "jeelakar_jb")]
public sealed class OccupationEntity
{
    [Key]
    [Column("id")]
    public byte Id { get; set; }

    [Column("occupation")]
    public string Name { get; set; } = string.Empty;
}

[Table("tbl_regions", Schema = "jeelakar_jb")]
public sealed class RegionEntity
{
    [Key]
    [Column("id")]
    public short Id { get; set; }

    [Column("region")]
    public string Name { get; set; } = string.Empty;
}

[Table("tbl_native", Schema = "jeelakar_jb")]
public sealed class NativeDistrictEntity
{
    [Key]
    [Column("id")]
    public short Id { get; set; }

    [Column("district")]
    public string Name { get; set; } = string.Empty;

    [Column("regionId")]
    public short RegionId { get; set; }
}

[Table("tbl_posted", Schema = "jeelakar_jb")]
public sealed class PostedByEntity
{
    [Key]
    [Column("id")]
    public byte Id { get; set; }

    [Column("posted")]
    public string Name { get; set; } = string.Empty;
}
