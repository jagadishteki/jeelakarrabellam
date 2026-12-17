using Matrimony.API.Data;
using Matrimony.API.DTOs.Lookups;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace Matrimony.API.Services;

public sealed class LookupService(AppDbContext db, IMemoryCache cache) : ILookupService
{
    private static readonly TimeSpan CacheDuration = TimeSpan.FromHours(1);

    public async Task<AllLookupsDto> GetAllLookupsAsync(CancellationToken ct = default)
    {
        return (await cache.GetOrCreateAsync("lookups:all", async entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = CacheDuration;

            var religions = await db.Religions.AsNoTracking()
                .OrderBy(x => x.Id)
                .Select(x => new LookupItemDto(x.Id, x.Name))
                .ToListAsync(ct);

            var maritalStatuses = await db.MaritalStatuses.AsNoTracking()
                .OrderBy(x => x.Id)
                .Select(x => new LookupItemDto(x.Id, x.Name))
                .ToListAsync(ct);

            var heights = await db.Heights.AsNoTracking()
                .OrderBy(x => x.Id)
                .Select(x => new LookupItemDto(x.Id, x.Label))
                .ToListAsync(ct);

            var complexions = await db.Complexions.AsNoTracking()
                .OrderBy(x => x.Id)
                .Select(x => new LookupItemDto(x.Id, x.Name))
                .ToListAsync(ct);

            var bodyTypes = await db.BodyTypes.AsNoTracking()
                .OrderBy(x => x.Id)
                .Select(x => new LookupItemDto(x.Id, x.Name))
                .ToListAsync(ct);

            var stars = await db.Stars.AsNoTracking()
                .OrderBy(x => x.Id)
                .Select(x => new LookupItemDto(x.Id, x.Name))
                .ToListAsync(ct);

            var padams = await db.Padams.AsNoTracking()
                .OrderBy(x => x.Id)
                .Select(x => new LookupItemDto(x.Id, x.Value.ToString()))
                .ToListAsync(ct);

            var rasis = await db.Rasis.AsNoTracking()
                .OrderBy(x => x.Id)
                .Select(x => new LookupItemDto(x.Id, x.Name))
                .ToListAsync(ct);

            var qualifications = await db.Qualifications.AsNoTracking()
                .OrderBy(x => x.Name)
                .Select(x => new LookupItemDto(x.Id, x.Name))
                .ToListAsync(ct);

            var occupations = await db.Occupations.AsNoTracking()
                .OrderBy(x => x.Name)
                .Select(x => new LookupItemDto(x.Id, x.Name))
                .ToListAsync(ct);

            var regions = await db.Regions.AsNoTracking()
                .OrderBy(x => x.Id)
                .Select(x => new LookupItemDto(x.Id, x.Name))
                .ToListAsync(ct);

            var districts = await db.NativeDistricts.AsNoTracking()
                .OrderBy(x => x.Name)
                .Select(x => new DistrictDto(x.Id, x.RegionId, x.Name))
                .ToListAsync(ct);

            var postedBy = await db.PostedByOptions.AsNoTracking()
                .Where(x => x.Id > 0)
                .OrderBy(x => x.Id)
                .Select(x => new LookupItemDto(x.Id, x.Name))
                .ToListAsync(ct);

            return new AllLookupsDto(
                religions,
                maritalStatuses,
                heights,
                complexions,
                bodyTypes,
                stars,
                padams,
                rasis,
                qualifications,
                occupations,
                regions,
                districts,
                postedBy);
        }))!;
    }

    public async Task<IReadOnlyList<LookupItemDto>> GetReligionsAsync(CancellationToken ct = default)
    {
        var all = await GetAllLookupsAsync(ct);
        return all.Religions;
    }

    public async Task<IReadOnlyList<CasteDto>> GetCastesAsync(short? religionId, CancellationToken ct = default)
    {
        var allCastes = (await cache.GetOrCreateAsync("lookups:castes", async entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = CacheDuration;
            return await db.Castes.AsNoTracking()
                .OrderBy(x => x.Name)
                .Select(x => new CasteDto(x.Id, x.ReligionId, x.Name))
                .ToListAsync(ct);
        }))!;

        return religionId.HasValue
            ? allCastes.Where(x => x.ReligionId == religionId.Value).ToList()
            : allCastes;
    }

    public async Task<IReadOnlyList<GothramDto>> GetGothramsAsync(byte? casteId, CancellationToken ct = default)
    {
        var allGothrams = (await cache.GetOrCreateAsync("lookups:gothrams", async entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = CacheDuration;
            return await db.Gothrams.AsNoTracking()
                .OrderBy(x => x.Name)
                .Select(x => new GothramDto(x.Id, x.CasteId, x.Name))
                .ToListAsync(ct);
        }))!;

        return casteId.HasValue
            ? allGothrams.Where(x => x.CasteId == casteId.Value).ToList()
            : allGothrams;
    }

    public async Task<IReadOnlyList<DistrictDto>> GetDistrictsAsync(short? regionId, CancellationToken ct = default)
    {
        var all = await GetAllLookupsAsync(ct);
        return regionId.HasValue
            ? all.Districts.Where(x => x.RegionId == regionId.Value).ToList()
            : all.Districts;
    }
}
