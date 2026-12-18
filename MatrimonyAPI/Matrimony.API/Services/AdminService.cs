using Matrimony.API.Data;
using Matrimony.API.Data.Entities;
using Matrimony.API.DTOs.Admin;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace Matrimony.API.Services;

public sealed class AdminService(
    AppDbContext db,
    IJwtTokenService jwtTokenService,
    IMemoryCache cache) : IAdminService
{
    private readonly PasswordHasher<ConsultantEntity> _passwordHasher = new();

    public async Task<AdminLoginResponseDto?> LoginAsync(
        AdminLoginRequestDto request,
        string ipAddress,
        CancellationToken ct = default)
    {
        var username = request.Username.Trim();
        var password = request.Password.Trim();

        var staff = await db.Consultants
            .FirstOrDefaultAsync(c => c.Username == username, ct);

        if (staff is null || !VerifyPassword(staff, password))
        {
            return null;
        }

        // Legacy HSP check if not maintenance or if consultant has a specific HSP configured
        if (!string.IsNullOrWhiteSpace(staff.Hsp)
            && !string.Equals(staff.Maintenance, "yes", StringComparison.OrdinalIgnoreCase)
            && !string.Equals(staff.Hsp, request.Hsp?.Trim(), StringComparison.Ordinal))
        {
            return null;
        }

        if (string.IsNullOrWhiteSpace(staff.PasswordHash))
        {
            staff.PasswordHash = _passwordHasher.HashPassword(staff, password);
            staff.LegacyPassword = string.Empty;
        }

        var nowIst = GetIstNow();
        var sessionId = Guid.NewGuid().ToString("N");
        db.StaffActivities.Add(new StaffActivityEntity
        {
            ConsultantId = staff.Id,
            Ip = ipAddress.Length <= 15 ? ipAddress : ipAddress[..15],
            SessionId = sessionId,
            Time = nowIst
        });

        await db.SaveChangesAsync(ct);

        var (token, expiresAt) = jwtTokenService.GenerateStaffToken(staff);
        var dto = new AdminUserDto(
            staff.Id,
            staff.Username ?? string.Empty,
            string.Equals(staff.Maintenance, "yes", StringComparison.OrdinalIgnoreCase));

        return new AdminLoginResponseDto(token, expiresAt, dto);
    }

    public async Task<IReadOnlyList<PendingProfileDto>> GetPendingVerificationAsync(CancellationToken ct = default)
    {
        return await db.Profiles.AsNoTracking()
            .Where(p => p.Activation == "TRUE" && p.Verification == "FALSE" && p.Suspend == 0)
            .OrderByDescending(p => p.IdNo)
            .Take(100)
            .Select(p => new PendingProfileDto(
                p.Id,
                p.SurName,
                p.Name,
                p.Gender,
                p.Cell1,
                p.Email1,
                p.CreatedDate,
                p.HasPhoto == 1))
            .ToListAsync(ct);
    }

    public async Task<bool> VerifyProfileAsync(string profileId, bool approved, CancellationToken ct = default)
    {
        var p = await db.Profiles.FirstOrDefaultAsync(x => x.Id == profileId && x.Activation == "TRUE", ct);
        if (p is null)
        {
            return false;
        }

        if (approved)
        {
            p.Verification = "TRUE";
            p.Suspend = 0;
        }
        else
        {
            p.Verification = "FALSE";
            p.Suspend = 1;
        }
        p.ModifiedDate = GetIstNow();

        await db.SaveChangesAsync(ct);
        cache.Remove("profiles:featured");
        return true;
    }

    public async Task<IReadOnlyList<RecentSubscriptionDto>> GetRecentSubscriptionsAsync(CancellationToken ct = default)
    {
        return await db.Subscriptions.AsNoTracking()
            .Where(s => s.Plan >= 25)
            .OrderByDescending(s => s.ActivationDate)
            .ThenByDescending(s => s.Sno)
            .Take(50)
            .Select(s => new RecentSubscriptionDto(
                s.ProfileId,
                s.ActivationDate,
                s.ExpiryDate,
                s.Plan,
                s.ViewedProfiles,
                s.Rap,
                s.Type))
            .ToListAsync(ct);
    }

    public async Task<(int UpdatedCount, IReadOnlyList<string> NotFoundIds)> ActivateSubscriptionsAsync(
        ActivateSubscriptionRequestDto request,
        CancellationToken ct = default)
    {
        var cleanIds = request.ProfileIds
            .Select(x => x.Trim())
            .Where(x => !string.IsNullOrEmpty(x))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        var todayIst = DateOnly.FromDateTime(GetIstNow());
        var expiry = todayIst.AddYears(1);
        var amount = request.ProfilesToAdd * 20;

        var subs = await db.Subscriptions
            .Where(s => cleanIds.Contains(s.ProfileId))
            .ToListAsync(ct);

        var foundSet = new HashSet<string>(subs.Select(s => s.ProfileId), StringComparer.OrdinalIgnoreCase);
        var notFound = cleanIds.Where(id => !foundSet.Contains(id)).ToList();

        foreach (var sub in subs)
        {
            sub.Plan += request.ProfilesToAdd;
            sub.Rap = amount;
            if (request.ProfilesToAdd >= 25 || !sub.ExpiryDate.HasValue)
            {
                sub.ActivationDate = todayIst;
                sub.ExpiryDate = expiry;
            }
        }

        if (subs.Count > 0)
        {
            await db.SaveChangesAsync(ct);
        }

        return (subs.Count, notFound);
    }

    public async Task<BlocklistResponseDto> GetBlocklistAsync(CancellationToken ct = default)
    {
        var nums = await db.BlockedNumbers.AsNoTracking()
            .OrderByDescending(x => x.Sno)
            .Take(50)
            .Select(x => new BlocklistEntryDto(x.Sno, x.Cell.ToString(), "phone"))
            .ToListAsync(ct);

        var emails = await db.BlockedEmails.AsNoTracking()
            .OrderByDescending(x => x.Sno)
            .Take(50)
            .Select(x => new BlocklistEntryDto(x.Sno, x.Email ?? string.Empty, "email"))
            .ToListAsync(ct);

        return new BlocklistResponseDto(nums, emails);
    }

    public async Task<(bool Success, string Message)> UpdateBlocklistAsync(
        BlockActionRequestDto request,
        CancellationToken ct = default)
    {
        var raw = request.Value.Trim();
        if (long.TryParse(raw, out var cell))
        {
            if (request.Block)
            {
                var exists = await db.BlockedNumbers.AnyAsync(b => b.Cell == cell, ct);
                if (!exists)
                {
                    db.BlockedNumbers.Add(new BlockedNoEntity { Cell = cell });
                    await db.SaveChangesAsync(ct);
                }
                return (true, $"Phone {cell} blocked.");
            }
            else
            {
                var rows = await db.BlockedNumbers.Where(b => b.Cell == cell).ToListAsync(ct);
                if (rows.Count == 0)
                {
                    return (false, $"Phone {cell} was not in blocklist.");
                }
                db.BlockedNumbers.RemoveRange(rows);
                await db.SaveChangesAsync(ct);
                return (true, $"Phone {cell} unblocked.");
            }
        }
        else
        {
            var email = raw.ToLowerInvariant();
            if (request.Block)
            {
                var exists = await db.BlockedEmails.AnyAsync(b => b.Email == email, ct);
                if (!exists)
                {
                    db.BlockedEmails.Add(new BlockedEmailEntity { Email = email });
                    await db.SaveChangesAsync(ct);
                }
                return (true, $"Email {email} blocked.");
            }
            else
            {
                var rows = await db.BlockedEmails.Where(b => b.Email == email).ToListAsync(ct);
                if (rows.Count == 0)
                {
                    return (false, $"Email {email} was not in blocklist.");
                }
                db.BlockedEmails.RemoveRange(rows);
                await db.SaveChangesAsync(ct);
                return (true, $"Email {email} unblocked.");
            }
        }
    }

    public async Task<IReadOnlyList<FeaturedSlotDto>> GetFeaturedSlotsAsync(CancellationToken ct = default)
    {
        return await db.FeaturedProfileSlots.AsNoTracking()
            .OrderBy(s => s.Sno)
            .Select(s => new FeaturedSlotDto(s.Sno, s.ProfileId, s.FromDate, s.ToDate))
            .ToListAsync(ct);
    }

    public async Task<bool> UpdateFeaturedSlotAsync(
        short sno,
        UpdateFeaturedSlotRequestDto request,
        CancellationToken ct = default)
    {
        var slot = await db.FeaturedProfileSlots.FirstOrDefaultAsync(s => s.Sno == sno, ct);
        if (slot is null)
        {
            return false;
        }

        slot.ProfileId = request.ProfileId.Trim();
        slot.FromDate = request.FromDate;
        slot.ToDate = request.ToDate;

        await db.SaveChangesAsync(ct);
        cache.Remove("profiles:featured");
        return true;
    }

    public async Task<IReadOnlyList<SuccessStoryDto>> GetSuccessStoriesAsync(
        bool onlyDisplayed,
        CancellationToken ct = default)
    {
        var query = db.SuccessStories.AsNoTracking();
        if (onlyDisplayed)
        {
            query = query.Where(s => s.Display == "TRUE");
        }

        return await query
            .OrderByDescending(s => s.Sno)
            .Take(50)
            .Select(s => new SuccessStoryDto(
                s.Sno,
                s.GroomId,
                s.BrideId,
                s.District1,
                s.District2,
                s.MarriageDate,
                s.Display == "TRUE"))
            .ToListAsync(ct);
    }

    public async Task<SuccessStoryDto> CreateSuccessStoryAsync(
        byte staffId,
        CreateSuccessStoryRequestDto request,
        CancellationToken ct = default)
    {
        var story = new SuccessStoryEntity
        {
            Consultant = staffId,
            GroomId = request.GroomId.Trim(),
            BrideId = request.BrideId.Trim(),
            District1 = request.District1?.Trim() ?? string.Empty,
            District2 = request.District2?.Trim() ?? string.Empty,
            MarriageDate = request.MarriageDate,
            Display = request.Display ? "TRUE" : "FALSE"
        };

        db.SuccessStories.Add(story);
        await db.SaveChangesAsync(ct);

        return new SuccessStoryDto(
            story.Sno,
            story.GroomId,
            story.BrideId,
            story.District1,
            story.District2,
            story.MarriageDate,
            story.Display == "TRUE");
    }

    public async Task<bool> ToggleSuccessStoryAsync(int sno, bool display, CancellationToken ct = default)
    {
        var story = await db.SuccessStories.FirstOrDefaultAsync(s => s.Sno == sno, ct);
        if (story is null)
        {
            return false;
        }

        story.Display = display ? "TRUE" : "FALSE";
        await db.SaveChangesAsync(ct);
        return true;
    }

    private bool VerifyPassword(ConsultantEntity staff, string providedPassword)
    {
        if (!string.IsNullOrWhiteSpace(staff.PasswordHash))
        {
            return _passwordHasher.VerifyHashedPassword(staff, staff.PasswordHash, providedPassword)
                is PasswordVerificationResult.Success or PasswordVerificationResult.SuccessRehashNeeded;
        }

        return !string.IsNullOrEmpty(staff.LegacyPassword)
            && string.Equals(staff.LegacyPassword, providedPassword, StringComparison.Ordinal);
    }

    private static DateTime GetIstNow()
    {
        var istZone = TimeZoneInfo.FindSystemTimeZoneById("India Standard Time");
        return TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, istZone);
    }
}
