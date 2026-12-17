using System.Data;
using Matrimony.API.Data;
using Matrimony.API.Data.Entities;
using Matrimony.API.DTOs.Subscriptions;
using Microsoft.EntityFrameworkCore;

namespace Matrimony.API.Services;

public sealed class SubscriptionService(AppDbContext db) : ISubscriptionService
{
    private static readonly IReadOnlyList<SubscriptionPlanOptionDto> StandardPlans =
    [
        new(
            "STD_25",
            "Standard 25 Profiles",
            25,
            500m,
            12,
            "Access contact details for 25 verified profiles with 1 year validity.")
    ];

    public async Task<SubscriptionStatusDto> GetMySubscriptionAsync(string profileId, CancellationToken ct = default)
    {
        var sub = await db.Subscriptions.AsNoTracking()
            .FirstOrDefaultAsync(s => s.ProfileId == profileId, ct);

        var todayIst = DateOnly.FromDateTime(GetIstNow());

        if (sub is null)
        {
            return new SubscriptionStatusDto(
                profileId, null, null, 0, 0, 0, false, false, [], StandardPlans);
        }

        var remaining = Math.Max(0, sub.Plan - sub.ViewedProfiles);
        var notExpired = sub.ExpiryDate.HasValue && sub.ExpiryDate.Value > todayIst;
        var isActive = sub.Plan > 0 && remaining > 0 && notExpired;
        var isExpired = sub.Plan > 0 && (!notExpired || remaining <= 0);
        var unlockedIds = ParseVpids(sub.ViewedProfileIds);

        return new SubscriptionStatusDto(
            profileId,
            sub.ActivationDate,
            sub.ExpiryDate,
            sub.Plan,
            sub.ViewedProfiles,
            remaining,
            isActive,
            isExpired,
            unlockedIds,
            StandardPlans);
    }

    public async Task<(UnlockedContactDto? Contact, string? Error, int StatusCode)> UnlockContactAsync(
        string myId,
        string myGender,
        string targetId,
        CancellationToken ct = default)
    {
        var tid = targetId.Trim();
        if (string.Equals(myId, tid, StringComparison.OrdinalIgnoreCase))
        {
            return (null, "Invalid target profile.", StatusCodes.Status400BadRequest);
        }

        var target = await db.Profiles.AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == tid && p.Activation == "TRUE", ct);

        if (target is null)
        {
            return (null, "Target profile not found.", StatusCodes.Status404NotFound);
        }

        if (!string.IsNullOrWhiteSpace(myGender) && string.Equals(target.Gender, myGender, StringComparison.OrdinalIgnoreCase))
        {
            return (null, "You cannot view contact details of the same gender.", StatusCodes.Status403Forbidden);
        }

        var todayIst = DateOnly.FromDateTime(GetIstNow());

        await using var tx = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable, ct);

        var sub = await db.Subscriptions
            .FirstOrDefaultAsync(s => s.ProfileId == myId, ct);

        if (sub is null || sub.Plan == 0)
        {
            return (null, "You have not taken a subscription yet. Subscribe to unlock contact details.", StatusCodes.Status402PaymentRequired);
        }

        var unlockedList = ParseVpids(sub.ViewedProfileIds);
        var alreadyUnlocked = unlockedList.Contains(tid, StringComparer.OrdinalIgnoreCase);

        if (!alreadyUnlocked)
        {
            var isQuotaValid = sub.ViewedProfiles < sub.Plan && sub.ExpiryDate.HasValue && sub.ExpiryDate.Value > todayIst;
            if (!isQuotaValid)
            {
                return (null, "Your subscription has expired or all profile credits have been used.", StatusCodes.Status402PaymentRequired);
            }

            if (target.Open == 0)
            {
                var receivedInterest = await db.History.AsNoTracking()
                    .AnyAsync(h => h.Direction == "self" && h.ProfileId == tid && h.ClientId == myId && h.Conclusion != 3, ct);

                var acceptedMyInterest = await db.History.AsNoTracking()
                    .AnyAsync(h => h.Direction == "self" && h.ProfileId == myId && h.ClientId == tid && h.Reply == 1 && h.Conclusion != 3, ct);

                if (!receivedInterest && !acceptedMyInterest)
                {
                    return (null,
                        "This member has hidden their contact details. Send an Express Interest first—once accepted, you can unlock their contact details.",
                        StatusCodes.Status403Forbidden);
                }
            }

            sub.ViewedProfiles += 1;
            sub.ViewedProfileIds = string.IsNullOrWhiteSpace(sub.ViewedProfileIds)
                ? tid
                : $"{sub.ViewedProfileIds},{tid}";

            db.ViewedProfiles.Add(new ViewedProfileEntity
            {
                ProfileId = myId,
                ClientId = tid,
                ViewedAt = GetIstNow()
            });

            await db.SaveChangesAsync(ct);
        }

        await tx.CommitAsync(ct);

        var remaining = Math.Max(0, sub.Plan - sub.ViewedProfiles);

        return (new UnlockedContactDto(
            target.Id,
            target.SurName,
            target.Name,
            target.Cell1,
            target.Cell1Verified == 1,
            target.Cell2,
            target.Cell2Verified == 1,
            target.Phone1,
            target.Phone2,
            target.Email1,
            target.Email1Verified == 1,
            target.Email2,
            target.Email2Verified == 1,
            target.Address,
            alreadyUnlocked,
            remaining), null, StatusCodes.Status200OK);
    }

    public async Task<HoroscopeCompatibilityDto> CheckCompatibilityAsync(
        string myId,
        string targetId,
        CancellationToken ct = default)
    {
        var tid = targetId.Trim();
        var profiles = await db.Profiles.AsNoTracking()
            .Where(p => p.Id == myId || p.Id == tid)
            .Select(p => new { p.Id, p.Gender, p.StarId, p.Padam, p.StarPadam })
            .ToListAsync(ct);

        var me = profiles.FirstOrDefault(p => p.Id.Equals(myId, StringComparison.OrdinalIgnoreCase));
        var target = profiles.FirstOrDefault(p => p.Id.Equals(tid, StringComparison.OrdinalIgnoreCase));

        if (me is null || target is null)
        {
            return new HoroscopeCompatibilityDto(false, false, null, null, "Profile data unavailable.");
        }

        var bride = me.Gender == "F" ? me : target;
        var groom = me.Gender == "M" ? me : target;

        if (bride.Gender != "F" || groom.Gender != "M")
        {
            return new HoroscopeCompatibilityDto(false, false, null, null, "Compatibility applies between a bride and groom profile.");
        }

        var brideSp = ResolveStarPadam(bride.StarId, bride.Padam, bride.StarPadam);
        var groomSp = ResolveStarPadam(groom.StarId, groom.Padam, groom.StarPadam);

        if (string.IsNullOrEmpty(brideSp) || string.IsNullOrEmpty(groomSp))
        {
            return new HoroscopeCompatibilityDto(false, false, brideSp, groomSp, "Star or Padam is not specified on one or both profiles.");
        }

        var isCompatible = await db.StarMatchings.AsNoTracking()
            .AnyAsync(m => m.Bride == brideSp && m.Groom == groomSp, ct);

        return new HoroscopeCompatibilityDto(
            true,
            isCompatible,
            brideSp,
            groomSp,
            isCompatible
                ? "Star & Padam match found in compatibility table."
                : "No match entry found for this Star & Padam combination.");
    }

    private static string ResolveStarPadam(short starId, string padam, string starPadam)
    {
        if (!string.IsNullOrWhiteSpace(starPadam) && starPadam.Contains('.'))
        {
            return starPadam.Trim();
        }
        if (starId <= 0)
        {
            return string.Empty;
        }
        var p = string.IsNullOrWhiteSpace(padam) ? "1" : padam.Trim();
        return $"{starId}.{p}";
    }

    private static List<string> ParseVpids(string? vpids)
        => string.IsNullOrWhiteSpace(vpids)
            ? []
            : vpids.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).ToList();

    private static DateTime GetIstNow()
    {
        var istZone = TimeZoneInfo.FindSystemTimeZoneById("India Standard Time");
        return TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, istZone);
    }
}
