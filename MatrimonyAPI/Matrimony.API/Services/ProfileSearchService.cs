using System.Net;
using Matrimony.API.Data;
using Matrimony.API.Data.Entities;
using Matrimony.API.DTOs.Profiles;
using Matrimony.API.Options;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Options;

namespace Matrimony.API.Services;

public sealed class ProfileSearchService(
    AppDbContext db,
    IMemoryCache cache,
    IOptions<StorageOptions> storageOptions,
    IOptions<NotificationOptions> notificationOptions,
    INotificationSender notificationSender) : IProfileSearchService
{
    private readonly string _uploadRoot = storageOptions.Value.UploadRootPath;

    private sealed record ProfileSummaryProjection(
        int IdNo,
        string Id,
        string SurName,
        string Name,
        string Gender,
        DateOnly? Dob,
        short MaritalStatusId,
        short HeightId,
        byte CasteId,
        string SubCaste,
        string Gothram,
        short StarId,
        string Padam,
        byte QualificationId,
        string QualificationDetail,
        byte OccupationId,
        string? OccupationDetail,
        int Income,
        string City,
        short NativeDistrictId,
        short HasPhoto,
        string PhotoPassword
    );

    public async Task<FeaturedProfilesResponseDto> GetFeaturedProfilesAsync(CancellationToken ct = default)
    {
        return (await cache.GetOrCreateAsync("profiles:featured", async entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10);

            var today = DateOnly.FromDateTime(DateTime.UtcNow.AddHours(5.5));
            var minDob = new DateOnly(1980, 1, 1);

            var brides = await GetFeaturedByGenderAsync("F", minDob, today, ct);
            var grooms = await GetFeaturedByGenderAsync("M", minDob, today, ct);

            return new FeaturedProfilesResponseDto(brides, grooms);
        }))!;
    }

    public async Task<PagedResultDto<ProfileSummaryDto>> SearchProfilesAsync(
        SearchProfilesRequestDto request,
        string? viewerGender,
        CancellationToken ct = default)
    {
        var page = Math.Max(1, request.Page);
        var pageSize = Math.Clamp(request.PageSize, 1, 50);

        var query = db.Profiles.AsNoTracking()
            .Where(p => p.Activation == "TRUE" && p.Verification == "TRUE");

        var hasGenderFilter = false;

        if (!string.IsNullOrWhiteSpace(request.ProfileId))
        {
            var targetId = request.ProfileId.Trim();
            query = query.Where(p => p.Id == targetId);
        }
        else
        {
            query = query.Where(p => p.Hide == "FALSE" && p.Contacted == 1 && p.Suspend == 0);

            var effectiveGender = !string.IsNullOrWhiteSpace(viewerGender)
                ? (viewerGender == "M" ? "F" : "M")
                : request.Gender?.Trim().ToUpperInvariant();

            if (effectiveGender is "M" or "F")
            {
                hasGenderFilter = true;
                query = query.Where(p => p.Gender == effectiveGender);
            }
            else
            {
                query = query.Where(p => p.Gender == "F" || p.Gender == "M");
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
        }

        var totalCount = await query.CountAsync(ct);

        var isAsc = string.Equals(request.Order, "asc", StringComparison.OrdinalIgnoreCase);
        var skip = (page - 1) * pageSize;
        var fetchWindow = skip + pageSize;

        List<ProfileSummaryProjection> projections;
        if (!hasGenderFilter && string.IsNullOrWhiteSpace(request.ProfileId) && fetchWindow <= 500)
        {
            // IX_tbl_profiles_search is ordered by (activation, verification, hide, gender, idNo DESC).
            // Querying F and M separately uses ordered index seeks with zero SQL Sort memory grant.
            var femaleQuery = query.Where(p => p.Gender == "F");
            var maleQuery = query.Where(p => p.Gender == "M");

            var orderedFemale = isAsc ? femaleQuery.OrderBy(p => p.IdNo) : femaleQuery.OrderByDescending(p => p.IdNo);
            var orderedMale = isAsc ? maleQuery.OrderBy(p => p.IdNo) : maleQuery.OrderByDescending(p => p.IdNo);

            var topFemales = await ProjectSummary(orderedFemale).Take(fetchWindow).ToListAsync(ct);
            var topMales = await ProjectSummary(orderedMale).Take(fetchWindow).ToListAsync(ct);

            var merged = topFemales.Concat(topMales);
            projections = (isAsc ? merged.OrderBy(p => p.IdNo) : merged.OrderByDescending(p => p.IdNo))
                .Skip(skip)
                .Take(pageSize)
                .ToList();
        }
        else
        {
            var ordered = isAsc
                ? query.OrderBy(p => p.IdNo)
                : query.OrderByDescending(p => p.IdNo);

            projections = await ProjectSummary(ordered)
                .Skip(skip)
                .Take(pageSize)
                .ToListAsync(ct);
        }

        var summaries = await MapSummariesAsync(projections, ct);
        var totalPages = totalCount == 0 ? 0 : (int)Math.Ceiling(totalCount / (double)pageSize);

        return new PagedResultDto<ProfileSummaryDto>(summaries, totalCount, page, pageSize, totalPages);
    }

    public async Task<(ProfileDetailDto? Profile, string? Error, int StatusCode)> GetProfileDetailAsync(
        string targetId,
        string? viewerProfileId,
        string? viewerGender,
        CancellationToken ct = default)
    {
        var id = targetId.Trim();
        var p = await db.Profiles.AsNoTracking()
            .FirstOrDefaultAsync(x => x.Id == id && x.Activation == "TRUE", ct);

        if (p is null)
        {
            return (null, "Profile not found.", StatusCodes.Status404NotFound);
        }

        if (!string.IsNullOrWhiteSpace(viewerGender)
            && !string.Equals(p.Id, viewerProfileId, StringComparison.OrdinalIgnoreCase)
            && string.Equals(p.Gender, viewerGender, StringComparison.OrdinalIgnoreCase))
        {
            return (null, "You cannot view profiles of the same gender.", StatusCodes.Status403Forbidden);
        }

        var religion = await db.Religions.AsNoTracking().Where(x => x.Id == p.ReligionId).Select(x => x.Name).FirstOrDefaultAsync(ct);
        var caste = await db.Castes.AsNoTracking().Where(x => x.Id == p.CasteId).Select(x => x.Name).FirstOrDefaultAsync(ct);
        var ms = await db.MaritalStatuses.AsNoTracking().Where(x => x.Id == p.MaritalStatusId).Select(x => x.Name).FirstOrDefaultAsync(ct);
        var height = await db.Heights.AsNoTracking().Where(x => x.Id == p.HeightId).Select(x => x.Label).FirstOrDefaultAsync(ct);
        var complexion = await db.Complexions.AsNoTracking().Where(x => x.Id == p.ComplexionId).Select(x => x.Name).FirstOrDefaultAsync(ct);
        var bodyType = await db.BodyTypes.AsNoTracking().Where(x => x.Id == p.BodyTypeId).Select(x => x.Name).FirstOrDefaultAsync(ct);
        var star = await db.Stars.AsNoTracking().Where(x => x.Id == p.StarId).Select(x => x.Name).FirstOrDefaultAsync(ct);
        var rasi = await db.Rasis.AsNoTracking().Where(x => x.Id == p.RasiId).Select(x => x.Name).FirstOrDefaultAsync(ct);
        var qualification = await db.Qualifications.AsNoTracking().Where(x => x.Id == p.QualificationId).Select(x => x.Name).FirstOrDefaultAsync(ct);
        var occupation = await db.Occupations.AsNoTracking().Where(x => x.Id == p.OccupationId).Select(x => x.Name).FirstOrDefaultAsync(ct);
        var nativeDistrict = await db.NativeDistricts.AsNoTracking().Where(x => x.Id == p.NativeDistrictId).Select(x => x.Name).FirstOrDefaultAsync(ct);
        var region = await db.Regions.AsNoTracking().Where(x => x.Id == p.RegionId).Select(x => x.Name).FirstOrDefaultAsync(ct);

        var gothramText = p.Gothram;
        if (byte.TryParse(p.Gothram, out var gothramId))
        {
            gothramText = await db.Gothrams.AsNoTracking()
                .Where(g => g.CasteId == p.CasteId && g.Id == gothramId)
                .Select(g => g.Name)
                .FirstOrDefaultAsync(ct) ?? p.Gothram;
        }

        var isPhotoProtected = !string.IsNullOrWhiteSpace(p.PhotoPassword);
        var photos = isPhotoProtected ? [] : ResolveProfilePhotos(p.Id);
        var age = CalculateAge(p.Dob);

        var detail = new ProfileDetailDto(
            p.Id,
            p.SurName,
            p.Name,
            p.Gender,
            ms,
            p.ChildrenCount,
            p.ChildrenDetails,
            height,
            p.Weight,
            complexion,
            bodyType,
            p.PhysicalStatus == 2 ? "PHC" : "Normal",
            p.PhcDetails,
            p.Dob,
            age,
            p.BirthTime,
            p.BirthPlace,
            p.BirthDistrict,
            p.BirthState,
            p.BirthCountry,
            star,
            p.Padam,
            rasi,
            p.BirthDetailsNote,
            religion,
            caste,
            p.SubCaste,
            gothramText,
            p.Ug,
            qualification,
            p.QualificationDetail,
            occupation,
            p.OccupationDetail ?? string.Empty,
            p.WorkingPlaceId == 1 ? "Abroad" : "India",
            p.Income,
            p.OfficeCity,
            p.OfficeDistrict,
            p.OfficeState,
            p.OfficeCountry,
            p.AboutYourself,
            p.Requirements,
            nativeDistrict,
            region,
            p.ForeignInterest == 1,
            p.FatherName,
            p.FatherOccupation,
            p.MotherName,
            p.MotherOccupation,
            p.BrothersCount,
            p.BrothersMarriedCount,
            p.SistersCount,
            p.SistersMarriedCount,
            p.FamilyDetails,
            p.PropertyValue,
            p.Properties,
            p.City,
            p.District,
            p.State,
            p.Country,
            p.Verification == "TRUE",
            p.HasPhoto == 1 || photos.Count > 0,
            isPhotoProtected,
            photos);

        return (detail, null, StatusCodes.Status200OK);
    }

    public async Task<string?> GetSavedSearchAsync(string profileId, CancellationToken ct = default)
    {
        return await db.Profiles.AsNoTracking()
            .Where(p => p.Id == profileId && p.Activation == "TRUE")
            .Select(p => p.SavedSearch)
            .FirstOrDefaultAsync(ct);
    }

    public async Task<bool> SaveSearchAsync(string profileId, string searchJson, CancellationToken ct = default)
    {
        if (searchJson.Length > 1000)
        {
            return false;
        }

        var profile = await db.Profiles
            .FirstOrDefaultAsync(p => p.Id == profileId && p.Activation == "TRUE", ct);

        if (profile is null)
        {
            return false;
        }

        profile.SavedSearch = searchJson;
        await db.SaveChangesAsync(ct);
        return true;
    }

    public async Task<(ForwardProfileResponseDto? Response, string? Error, int StatusCode)> ForwardProfileAsync(
        string targetId,
        ForwardProfileRequestDto request,
        CancellationToken ct = default)
    {
        var tid = targetId.Trim();
        var (detail, error, statusCode) = await GetProfileDetailAsync(tid, null, null, ct);
        if (detail is null)
        {
            return (null, error ?? "Profile not found.", statusCode);
        }

        var frontendBase = notificationOptions.Value.FrontendBaseUrl.TrimEnd('/');
        var profileUrl = $"{frontendBase}/profiles/{Uri.EscapeDataString(detail.Id)}";

        var htmlBody = $"""
            <div style="font-family:Segoe UI,Arial,sans-serif;max-width:600px;color:#1e293b">
              <h2 style="color:#991b1b">Jeelakarrabellam Matrimony - Shared Profile ({WebUtility.HtmlEncode(detail.Id)})</h2>
              <p>Hello {WebUtility.HtmlEncode(request.FriendName.Trim())},</p>
              <p><strong>{WebUtility.HtmlEncode(request.SenderName.Trim())}</strong> ({WebUtility.HtmlEncode(request.Relation.Trim())}, Ph: {WebUtility.HtmlEncode(request.SenderPhone.Trim())}) shared a Telugu matrimony profile with you:</p>
              <table style="border-collapse:collapse;width:100%;margin:16px 0;font-size:14px">
                <tr><td style="padding:6px 0;color:#64748b">Profile ID</td><td style="padding:6px 0;font-weight:bold">{WebUtility.HtmlEncode(detail.Id)}</td></tr>
                <tr><td style="padding:6px 0;color:#64748b">Name</td><td style="padding:6px 0;font-weight:bold">{WebUtility.HtmlEncode(detail.SurName)} {WebUtility.HtmlEncode(detail.Name)}</td></tr>
                <tr><td style="padding:6px 0;color:#64748b">Age / Height</td><td style="padding:6px 0">{detail.AgeYears} yrs &middot; {WebUtility.HtmlEncode(detail.Height ?? "N/A")}</td></tr>
                <tr><td style="padding:6px 0;color:#64748b">Caste / Gothram</td><td style="padding:6px 0">{WebUtility.HtmlEncode(detail.Caste ?? "N/A")} &middot; {WebUtility.HtmlEncode(detail.Gothram)}</td></tr>
                <tr><td style="padding:6px 0;color:#64748b">Education</td><td style="padding:6px 0">{WebUtility.HtmlEncode(detail.QualificationDetail)} ({WebUtility.HtmlEncode(detail.Qualification ?? "N/A")})</td></tr>
                <tr><td style="padding:6px 0;color:#64748b">Occupation</td><td style="padding:6px 0">{WebUtility.HtmlEncode(detail.OccupationDetail)} ({WebUtility.HtmlEncode(detail.Occupation ?? "N/A")})</td></tr>
                <tr><td style="padding:6px 0;color:#64748b">City</td><td style="padding:6px 0">{WebUtility.HtmlEncode(detail.City)}</td></tr>
              </table>
              <p><a href="{WebUtility.HtmlEncode(profileUrl)}" style="background:#b91c1c;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold">View Full Profile</a></p>
            </div>
            """;

        var delivered = await notificationSender.SendEmailAsync(
            request.FriendEmail.Trim(),
            $"Matrimony Profile Shared: {detail.Id} ({detail.SurName} {detail.Name})",
            htmlBody,
            ct);

        return (new ForwardProfileResponseDto(
            delivered
                ? $"Profile {detail.Id} forwarded to {request.FriendEmail.Trim()}."
                : $"Profile forward queued for {request.FriendEmail.Trim()} (SMTP not configured in this environment).",
            delivered), null, StatusCodes.Status200OK);
    }

    private async Task<IReadOnlyList<ProfileSummaryDto>> GetFeaturedByGenderAsync(
        string gender,
        DateOnly minDob,
        DateOnly today,
        CancellationToken ct)
    {
        var activeSlotIds = await db.FeaturedProfileSlots.AsNoTracking()
            .Where(s => !string.IsNullOrEmpty(s.ProfileId) && s.ToDate != null && s.ToDate >= today)
            .Select(s => s.ProfileId)
            .ToListAsync(ct);

        var profiles = new List<ProfileSummaryProjection>();
        if (activeSlotIds.Count > 0)
        {
            var slotProfiles = await ProjectSummary(
                db.Profiles.AsNoTracking()
                    .Where(p => activeSlotIds.Contains(p.Id)
                        && p.Gender == gender
                        && p.Activation == "TRUE"
                        && p.Verification == "TRUE"
                        && p.Hide == "FALSE"))
                .Take(6)
                .ToListAsync(ct);
            profiles.AddRange(slotProfiles);
        }

        if (profiles.Count < 6)
        {
            var existingIds = profiles.Select(p => p.Id).ToList();
            var needed = 6 - profiles.Count;

            var fallbackQuery = db.Profiles.AsNoTracking()
                .Where(p => !existingIds.Contains(p.Id)
                    && p.Activation == "TRUE"
                    && p.Verification == "TRUE"
                    && p.Hide == "FALSE"
                    && p.Gender == gender
                    && p.Dob != null && p.Dob > minDob
                    && p.Party != 2
                    && p.Contacted != 0
                    && p.PhotoPassword == ""
                    && p.HasPhoto == 1
                    && p.Featured != 0)
                .OrderByDescending(p => p.IdNo);

            var fallback = await ProjectSummary(fallbackQuery)
                .Take(needed)
                .ToListAsync(ct);

            profiles.AddRange(fallback);
        }

        return await MapSummariesAsync(profiles, ct);
    }

    private static IQueryable<ProfileSummaryProjection> ProjectSummary(IQueryable<ProfileEntity> query)
        => query.Select(p => new ProfileSummaryProjection(
            p.IdNo,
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
            p.PhotoPassword));

    private async Task<IReadOnlyList<ProfileSummaryDto>> MapSummariesAsync(
        IReadOnlyList<ProfileSummaryProjection> profiles,
        CancellationToken ct)
    {
        if (profiles.Count == 0)
        {
            return [];
        }

        var castes = await db.Castes.AsNoTracking().ToDictionaryAsync(x => x.Id, x => x.Name, ct);
        var heights = await db.Heights.AsNoTracking().ToDictionaryAsync(x => (short)x.Id, x => x.Label, ct);
        var msMap = await db.MaritalStatuses.AsNoTracking().ToDictionaryAsync(x => (short)x.Id, x => x.Name, ct);
        var stars = await db.Stars.AsNoTracking().ToDictionaryAsync(x => (short)x.Id, x => x.Name, ct);
        var quals = await db.Qualifications.AsNoTracking().ToDictionaryAsync(x => x.Id, x => x.Name, ct);
        var occs = await db.Occupations.AsNoTracking().ToDictionaryAsync(x => x.Id, x => x.Name, ct);
        var natives = await db.NativeDistricts.AsNoTracking().ToDictionaryAsync(x => x.Id, x => x.Name, ct);
        var gothrams = await db.Gothrams.AsNoTracking()
            .ToDictionaryAsync(x => (x.CasteId, x.Id), x => x.Name, ct);

        return profiles.Select(p =>
        {
            var isProtected = !string.IsNullOrWhiteSpace(p.PhotoPassword);
            var hasPhoto = p.HasPhoto == 1;
            var thumbUrl = !isProtected && hasPhoto && ThumbnailExists(p.Id)
                ? $"/uploads/{p.Id}/thumbnail.jpg"
                : null;

            var gothramName = p.Gothram;
            if (byte.TryParse(p.Gothram, out var gid) && gothrams.TryGetValue((p.CasteId, gid), out var gName))
            {
                gothramName = gName;
            }

            return new ProfileSummaryDto(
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
                thumbUrl);
        }).ToList();
    }

    private bool ThumbnailExists(string profileId)
    {
        if (string.IsNullOrWhiteSpace(_uploadRoot))
        {
            return false;
        }
        return File.Exists(Path.Combine(_uploadRoot, profileId, "thumbnail.jpg"));
    }

    private IReadOnlyList<string> ResolveProfilePhotos(string profileId)
    {
        if (string.IsNullOrWhiteSpace(_uploadRoot))
        {
            return [];
        }

        var dir = Path.Combine(_uploadRoot, profileId);
        if (!Directory.Exists(dir))
        {
            return [];
        }

        var allowedExts = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { ".jpg", ".jpeg", ".png", ".webp" };
        var excluded = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { "thumb.jpg", "Thumbs.db" };

        var files = Directory.EnumerateFiles(dir)
            .Select(Path.GetFileName)
            .Where(name => !string.IsNullOrEmpty(name)
                && !excluded.Contains(name)
                && allowedExts.Contains(Path.GetExtension(name)))
            .OrderBy(name => name!.StartsWith("thumbnail", StringComparison.OrdinalIgnoreCase) ? 0 : 1)
            .ThenBy(name => name)
            .Select(name => $"/uploads/{profileId}/{name}")
            .ToList();

        return files;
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
}
