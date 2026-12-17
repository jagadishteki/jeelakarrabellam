using Matrimony.API.DTOs.Lookups;

namespace Matrimony.API.Services;

public interface ILookupService
{
    Task<AllLookupsDto> GetAllLookupsAsync(CancellationToken ct = default);
    Task<IReadOnlyList<LookupItemDto>> GetReligionsAsync(CancellationToken ct = default);
    Task<IReadOnlyList<CasteDto>> GetCastesAsync(short? religionId, CancellationToken ct = default);
    Task<IReadOnlyList<GothramDto>> GetGothramsAsync(byte? casteId, CancellationToken ct = default);
    Task<IReadOnlyList<DistrictDto>> GetDistrictsAsync(short? regionId, CancellationToken ct = default);
}
