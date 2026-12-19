using Matrimony.API.Data;
using Matrimony.API.Data.Entities;
using Matrimony.API.DTOs.Interactions;
using Matrimony.API.DTOs.Profiles;
using Matrimony.API.Options;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace Matrimony.API.Services;

public sealed class InteractionService(
    AppDbContext db,
    IProfileSearchService searchService,
    IOptions<StorageOptions> storageOptions) : IInteractionService
{
    private readonly string _uploadRoot = storageOptions.Value.UploadRootPath;

    public async Task<IReadOnlyList<InteractionProfileItemDto>> GetShortlistedAsync(string myId, CancellationToken ct = default)
    {
        var entries = await db.Shortlisted.AsNoTracking()
            .Where(s => s.ProfileId == myId && s.IdActive == 1 && s.ClientActive == 1)
            .OrderByDescending(s => s.CreatedAt)
            .ThenByDescending(s => s.Sno)
            .Select(s => new { s.ClientId, s.CreatedAt })
            .Take(100)
            .ToListAsync(ct);

        return await HydrateInteractionProfilesAsync(
            myId,
            entries.Select(e => (e.ClientId, (DateTime?)e.CreatedAt)).ToList(), ct);
    }

    public Task<PagedResultDto<InteractionProfileItemDto>> SearchShortlistedAsync(
        string myId,
        SearchProfilesRequestDto request,
        CancellationToken ct = default)
    {
        var scoped = db.Shortlisted.AsNoTracking()
            .Where(s => s.ProfileId == myId && s.IdActive == 1 && s.ClientActive == 1)
            .Select(s => new ScopedInteractionRow { ClientId = s.ClientId, InteractionDate = s.CreatedAt, Sno = s.Sno });

        return SearchScopedInteractionsAsync(myId, scoped, request, allUnlocked: false, ct);
    }

    public async Task<(bool Success, string? Error)> AddShortlistAsync(
        string myId,
        string myGender,
        string targetId,
        CancellationToken ct = default)
    {
        var tid = targetId.Trim();
        if (string.Equals(myId, tid, StringComparison.OrdinalIgnoreCase))
        {
            return (false, "You cannot shortlist your own profile.");
        }

        var target = await db.Profiles.AsNoTracking()
            .Where(p => p.Id == tid && p.Activation == "TRUE")
            .Select(p => new { p.Id, p.Gender })
            .FirstOrDefaultAsync(ct);

        if (target is null)
        {
            return (false, "Target profile not found.");
        }

        if (!string.IsNullOrWhiteSpace(myGender) && string.Equals(target.Gender, myGender, StringComparison.OrdinalIgnoreCase))
        {
            return (false, "You cannot shortlist a profile of the same gender.");
        }

        var exists = await db.Shortlisted.AsNoTracking()
            .AnyAsync(s => s.ProfileId == myId && s.ClientId == tid && s.IdActive == 1 && s.ClientActive == 1, ct);

        if (exists)
        {
            return (false, "Profile is already shortlisted.");
        }

        db.Shortlisted.Add(new ShortlistedEntity
        {
            ProfileId = myId,
            ClientId = tid,
            IdActive = 1,
            ClientActive = 1,
            CreatedAt = GetIstNow()
        });

        await db.SaveChangesAsync(ct);
        return (true, null);
    }

    public async Task<bool> RemoveShortlistAsync(string myId, string targetId, CancellationToken ct = default)
    {
        var tid = targetId.Trim();
        var rows = await db.Shortlisted
            .Where(s => s.ProfileId == myId && s.ClientId == tid)
            .ToListAsync(ct);

        if (rows.Count == 0)
        {
            return false;
        }

        db.Shortlisted.RemoveRange(rows);
        await db.SaveChangesAsync(ct);
        return true;
    }

    public async Task<IReadOnlyList<InteractionProfileItemDto>> GetViewedAsync(string myId, CancellationToken ct = default)
    {
        var rows = await db.ViewedProfiles.AsNoTracking()
            .Where(v => v.ProfileId == myId)
            .OrderByDescending(v => v.ViewedAt)
            .ThenByDescending(v => v.Sno)
            .Select(v => new { v.ClientId, v.ViewedAt })
            .Take(100)
            .ToListAsync(ct);

        return await HydrateInteractionProfilesAsync(
            myId,
            rows.Select(r => (r.ClientId, (DateTime?)r.ViewedAt)).ToList(), ct, allUnlocked: true);
    }

    public Task<PagedResultDto<InteractionProfileItemDto>> SearchViewedAsync(
        string myId,
        SearchProfilesRequestDto request,
        CancellationToken ct = default)
    {
        var scoped = db.ViewedProfiles.AsNoTracking()
            .Where(v => v.ProfileId == myId)
            .Select(v => new ScopedInteractionRow { ClientId = v.ClientId, InteractionDate = v.ViewedAt, Sno = v.Sno });

        return SearchScopedInteractionsAsync(myId, scoped, request, allUnlocked: true, ct);
    }

    public async Task<IReadOnlyList<ProfileDetailDto>> CompareProfilesAsync(
        string myId,
        string myGender,
        IReadOnlyList<string> ids,
        CancellationToken ct = default)
    {
        var cleanIds = ids
            .Where(x => !string.IsNullOrWhiteSpace(x))
            .Select(x => x.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .Take(4)
            .ToList();

        var list = new List<ProfileDetailDto>();
        foreach (var id in cleanIds)
        {
            var (profile, _, _) = await searchService.GetProfileDetailAsync(id, myId, myGender, ct);
            if (profile is not null)
            {
                list.Add(profile);
            }
        }
        return list;
    }

    public async Task<(bool Success, string? Error)> ReportProfileAsync(
        string myId,
        string targetId,
        ReportProfileRequestDto request,
        CancellationToken ct = default)
    {
        var tid = targetId.Trim();
        var exists = await db.ProfileReports.AsNoTracking()
            .AnyAsync(r => r.ProfileId == myId && r.ClientId == tid && r.Checked == 0, ct);

        if (exists)
        {
            return (false, "You have already reported this profile.");
        }

        db.ProfileReports.Add(new ProfileReportEntity
        {
            ProfileId = myId,
            ClientId = tid,
            Type = request.Type.Trim(),
            Remark = request.Remark?.Trim() ?? string.Empty,
            ReportedAt = GetIstNow(),
            Checked = 0
        });

        await db.SaveChangesAsync(ct);
        return (true, null);
    }

    private sealed class ScopedInteractionRow
    {
        public string ClientId { get; init; } = string.Empty;
        public DateTime InteractionDate { get; init; }
        public int Sno { get; init; }
    }

    private async Task<PagedResultDto<InteractionProfileItemDto>> SearchScopedInteractionsAsync(
        string myId,
        IQueryable<ScopedInteractionRow> scoped,
        SearchProfilesRequestDto request,
        bool allUnlocked,
        CancellationToken ct)
    {
        var page = Math.Max(1, request.Page);
        var pageSize = Math.Clamp(request.PageSize, 1, 50);

        var filteredProfiles = ApplySearchFilters(
            db.Profiles.AsNoTracking().Where(p => p.Activation == "TRUE"),
            request);

        var joined =
            from s in scoped
            join p in filteredProfiles on s.ClientId equals p.Id
            group s by s.ClientId into g
            select new
            {
                ClientId = g.Key,
                InteractionDate = g.Max(x => x.InteractionDate),
                Sno = g.Max(x => x.Sno)
            };

        var totalCount = await joined.CountAsync(ct);
        if (totalCount == 0)
        {
            return new PagedResultDto<InteractionProfileItemDto>([], 0, page, pageSize, 0);
        }

        var isAsc = string.Equals(request.Order, "asc", StringComparison.OrdinalIgnoreCase);
        var ordered = isAsc
            ? joined.OrderBy(x => x.InteractionDate).ThenBy(x => x.Sno)
            : joined.OrderByDescending(x => x.InteractionDate).ThenByDescending(x => x.Sno);

        var pageEntries = await ordered
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        var items = await HydrateInteractionProfilesAsync(
            myId,
            pageEntries.Select(e => (e.ClientId, (DateTime?)e.InteractionDate)).ToList(),
            ct,
            allUnlocked);

        var totalPages = (int)Math.Ceiling(totalCount / (double)pageSize);
        return new PagedResultDto<InteractionProfileItemDto>(items, totalCount, page, pageSize, totalPages);
    }

    private static IQueryable<ProfileEntity> ApplySearchFilters(
        IQueryable<ProfileEntity> query,
        SearchProfilesRequestDto request)
    {
        if (!string.IsNullOrWhiteSpace(request.ProfileId))
        {
            var targetId = request.ProfileId.Trim();
            return query.Where(p => p.Id == targetId);
        }

        if (request.ReligionId.HasValue)
        {
            query = query.Where(p => p.ReligionId == request.ReligionId.Value);
        }

        if (request.CasteId.HasValue)
        {
            query = query.Where(p => p.CasteId == request.CasteId.Value);
        }

        var today = DateOnly.FromDateTime(DateTime.UtcNow.AddHours(5.5));
        if (request.AgeFrom is > 0)
        {
            var maxDob = today.AddYears(-request.AgeFrom.Value);
            query = query.Where(p => p.Dob != null && p.Dob <= maxDob);
        }

        if (request.AgeTo is > 0)
        {
            var minDob = today.AddYears(-(request.AgeTo.Value + 1)).AddDays(1);
            query = query.Where(p => p.Dob != null && p.Dob >= minDob);
        }

        if (request.HeightFrom.HasValue)
        {
            query = query.Where(p => p.HeightId >= request.HeightFrom.Value);
        }

        if (request.HeightTo.HasValue)
        {
            query = query.Where(p => p.HeightId <= request.HeightTo.Value);
        }

        if (request.MaritalStatusIds is { Count: > 0 })
        {
            query = query.Where(p => request.MaritalStatusIds.Contains(p.MaritalStatusId));
        }

        if (request.QualificationIds is { Count: > 0 })
        {
            query = query.Where(p => request.QualificationIds.Contains(p.QualificationId));
        }

        if (request.OccupationIds is { Count: > 0 })
        {
            query = query.Where(p => request.OccupationIds.Contains(p.OccupationId));
        }

        if (request.NativeDistrictIds is { Count: > 0 })
        {
            query = query.Where(p => request.NativeDistrictIds.Contains(p.NativeDistrictId));
        }

        if (request.WorkingPlaceId.HasValue)
        {
            query = query.Where(p => p.WorkingPlaceId == request.WorkingPlaceId.Value);
        }

        if (request.ForeignInterest.HasValue)
        {
            query = query.Where(p => p.ForeignInterest == request.ForeignInterest.Value);
        }

        if (request.IncomeFrom.HasValue)
        {
            query = query.Where(p => p.Income >= request.IncomeFrom.Value);
        }

        if (request.IncomeTo.HasValue)
        {
            query = query.Where(p => p.Income <= request.IncomeTo.Value);
        }

        if (request.HasPhoto.HasValue)
        {
            var photoFlag = request.HasPhoto.Value ? (short)1 : (short)0;
            query = query.Where(p => p.HasPhoto == photoFlag);
        }

        if (!string.IsNullOrWhiteSpace(request.City))
        {
            var city = request.City.Trim();
            query = query.Where(p => p.City == city || p.District == city);
        }

        return query;
    }

    private async Task<IReadOnlyList<InteractionProfileItemDto>> HydrateInteractionProfilesAsync(
        string myId,
        IReadOnlyList<(string OtherId, DateTime? Date)> entries,
        CancellationToken ct,
        bool allUnlocked = false)
    {
        if (entries.Count == 0)
        {
            return [];
        }

        var distinctIds = entries.Select(e => e.OtherId).Distinct().ToList();

        var profiles = await db.Profiles.AsNoTracking()
            .Where(p => distinctIds.Contains(p.Id) && p.Activation == "TRUE")
            .Select(p => new
            {
                p.Id,
                p.SurName,
                p.Name,
                p.Gender,
                p.Dob,
                p.MaritalStatusId,
                p.HeightId,
                p.CasteId,
                p.SubCaste,
                p.Gothram,
                p.StarId,
                p.Padam,
                p.QualificationId,
                p.QualificationDetail,
                p.OccupationId,
                p.OccupationDetail,
                p.Income,
                p.City,
                p.NativeDistrictId,
                p.HasPhoto,
                p.PhotoPassword
            })
            .ToDictionaryAsync(p => p.Id, ct);

        if (profiles.Count == 0)
        {
            return [];
        }

        var unlockedIds = allUnlocked
            ? distinctIds.ToHashSet(StringComparer.OrdinalIgnoreCase)
            : (await db.ViewedProfiles.AsNoTracking()
                .Where(v => v.ProfileId == myId && distinctIds.Contains(v.ClientId))
                .Select(v => v.ClientId)
                .ToListAsync(ct)).ToHashSet(StringComparer.OrdinalIgnoreCase);

        var castes = await db.Castes.AsNoTracking().ToDictionaryAsync(x => x.Id, x => x.Name, ct);
        var heights = await db.Heights.AsNoTracking().ToDictionaryAsync(x => (short)x.Id, x => x.Label, ct);
        var msMap = await db.MaritalStatuses.AsNoTracking().ToDictionaryAsync(x => (short)x.Id, x => x.Name, ct);
        var stars = await db.Stars.AsNoTracking().ToDictionaryAsync(x => (short)x.Id, x => x.Name, ct);
        var quals = await db.Qualifications.AsNoTracking().ToDictionaryAsync(x => x.Id, x => x.Name, ct);
        var occs = await db.Occupations.AsNoTracking().ToDictionaryAsync(x => x.Id, x => x.Name, ct);
        var natives = await db.NativeDistricts.AsNoTracking().ToDictionaryAsync(x => x.Id, x => x.Name, ct);
        var gothrams = await db.Gothrams.AsNoTracking()
            .ToDictionaryAsync(x => (x.CasteId, x.Id), x => x.Name, ct);

        var result = new List<InteractionProfileItemDto>();
        foreach (var entry in entries)
        {
            if (!profiles.TryGetValue(entry.OtherId, out var p))
            {
                continue;
            }

            var isProtected = !string.IsNullOrWhiteSpace(p.PhotoPassword);
            var hasPhoto = p.HasPhoto == 1;
            var photos = !isProtected && hasPhoto
                ? ProfileSearchService.ResolveProfilePhotosFromRoot(_uploadRoot, p.Id)
                : [];
            var thumbUrl = !isProtected && hasPhoto && !string.IsNullOrWhiteSpace(_uploadRoot)
                && File.Exists(Path.Combine(_uploadRoot, p.Id, "thumbnail.jpg"))
                    ? $"/uploads/{p.Id}/thumbnail.jpg"
                    : photos.FirstOrDefault();

            var gothramName = p.Gothram;
            if (byte.TryParse(p.Gothram, out var gid) && gothrams.TryGetValue((p.CasteId, gid), out var gName))
            {
                gothramName = gName;
            }

            var summary = new ProfileSummaryDto(
                p.Id,
                p.SurName,
                p.Name,
                p.Gender,
                CalculateAge(p.Dob),
                p.Dob,
                msMap.GetValueOrDefault(p.MaritalStatusId),
                heights.GetValueOrDefault(p.HeightId),
                castes.GetValueOrDefault(p.CasteId),
                p.SubCaste,
                gothramName,
                stars.GetValueOrDefault(p.StarId),
                p.Padam,
                !string.IsNullOrWhiteSpace(p.QualificationDetail)
                    ? p.QualificationDetail
                    : quals.GetValueOrDefault(p.QualificationId),
                !string.IsNullOrWhiteSpace(p.OccupationDetail)
                    ? p.OccupationDetail
                    : occs.GetValueOrDefault(p.OccupationId),
                p.Income,
                p.City,
                natives.GetValueOrDefault(p.NativeDistrictId),
                hasPhoto,
                isProtected,
                thumbUrl,
                photos,
                unlockedIds.Contains(p.Id));

            result.Add(new InteractionProfileItemDto(summary, NormalizeLegacyDate(entry.Date)));
        }

        return result;
    }

    private static int? CalculateAge(DateOnly? dob)
    {
        if (dob is null || dob.Value.Year < 1900)
        {
            return null;
        }
        var today = DateOnly.FromDateTime(DateTime.UtcNow.AddHours(5.5));
        var age = today.Year - dob.Value.Year;
        if (dob.Value > today.AddYears(-age))
        {
            age--;
        }
        return age;
    }

    private static readonly DateTime LegacySentinelCutoff = new(1970, 1, 1, 0, 0, 1);

    private static DateTime? NormalizeLegacyDate(DateTime? value)
        => value is null || value.Value <= LegacySentinelCutoff ? null : value;

    private static DateTime GetIstNow()
    {
        var istZone = TimeZoneInfo.FindSystemTimeZoneById("India Standard Time");
        return TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, istZone);
    }
}
