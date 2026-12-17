namespace Matrimony.API.DTOs.Lookups;

public sealed record LookupItemDto(int Id, string Name);

public sealed record CasteDto(int Id, short ReligionId, string Name);

public sealed record GothramDto(int Id, int CasteId, string Name);

public sealed record DistrictDto(short Id, short RegionId, string Name);

public sealed record AllLookupsDto(
    IReadOnlyList<LookupItemDto> Religions,
    IReadOnlyList<LookupItemDto> MaritalStatuses,
    IReadOnlyList<LookupItemDto> Heights,
    IReadOnlyList<LookupItemDto> Complexions,
    IReadOnlyList<LookupItemDto> BodyTypes,
    IReadOnlyList<LookupItemDto> Stars,
    IReadOnlyList<LookupItemDto> Padams,
    IReadOnlyList<LookupItemDto> Rasis,
    IReadOnlyList<LookupItemDto> Qualifications,
    IReadOnlyList<LookupItemDto> Occupations,
    IReadOnlyList<LookupItemDto> Regions,
    IReadOnlyList<DistrictDto> Districts,
    IReadOnlyList<LookupItemDto> PostedByOptions
);
