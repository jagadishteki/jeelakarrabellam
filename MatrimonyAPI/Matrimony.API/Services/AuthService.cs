using System.Security.Cryptography;
using System.Text;
using Matrimony.API.Data;
using Matrimony.API.Data.Entities;
using Matrimony.API.DTOs.Auth;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Matrimony.API.Services;

public sealed class AuthService(
    AppDbContext db,
    IJwtTokenService jwtTokenService,
    IHostEnvironment environment,
    ILogger<AuthService> logger) : IAuthService
{
    private readonly PasswordHasher<ProfileEntity> _passwordHasher = new();

    public async Task<LoginResponseDto?> LoginAsync(
        LoginRequestDto request,
        string ipAddress,
        CancellationToken ct = default)
    {
        var identifier = request.Identifier.Trim();
        var password = request.Password.Trim();
        var targetProfileId = request.ProfileId?.Trim();

        if (string.IsNullOrEmpty(identifier) || string.IsNullOrEmpty(password))
        {
            return null;
        }

        IQueryable<ProfileEntity> query = db.Profiles
            .Where(p => p.Activation == "TRUE");

        if (!string.IsNullOrEmpty(targetProfileId))
        {
            query = query.Where(p => p.Id == targetProfileId
                && (p.Id == identifier || p.Cell1 == identifier || p.Email1 == identifier));
        }
        else
        {
            query = query.Where(p => p.Id == identifier || p.Cell1 == identifier || p.Email1 == identifier);
        }

        var candidates = await query.ToListAsync(ct);
        if (candidates.Count == 0)
        {
            return null;
        }

        var verifiedProfiles = new List<ProfileEntity>();
        foreach (var candidate in candidates)
        {
            if (VerifyPassword(candidate, password, out _))
            {
                verifiedProfiles.Add(candidate);
            }
        }

        if (verifiedProfiles.Count == 0)
        {
            return null;
        }

        if (verifiedProfiles.Count > 1)
        {
            var casteIds = verifiedProfiles.Select(p => p.CasteId).Distinct().ToList();
            var casteMap = await db.Castes.AsNoTracking()
                .Where(c => casteIds.Contains(c.Id))
                .ToDictionaryAsync(c => c.Id, c => c.Name, ct);

            var choices = verifiedProfiles
                .OrderByDescending(p => p.CreatedDate)
                .ThenByDescending(p => p.IdNo)
                .Select(p => new LoginProfileChoiceDto(
                    p.Id,
                    p.SurName,
                    p.Name,
                    casteMap.GetValueOrDefault(p.CasteId),
                    p.CreatedDate,
                    NeedsProfileCompletion(p)))
                .ToList();

            return new LoginResponseDto(
                RequiresProfileSelection: true,
                AccessToken: null,
                ExpiresAt: null,
                Member: null,
                ProfileChoices: choices);
        }

        var profile = verifiedProfiles[0];

        // Seamlessly upgrade legacy plaintext password to salted PBKDF2 hash on first successful login
        if (string.IsNullOrWhiteSpace(profile.PasswordHash))
        {
            profile.PasswordHash = _passwordHasher.HashPassword(profile, password);
            profile.LegacyPassword = string.Empty;
        }
        else if (VerifyPassword(profile, password, out var needsRehash) && needsRehash)
        {
            profile.PasswordHash = _passwordHasher.HashPassword(profile, password);
        }

        var nowIst = GetIstNow();
        var truncatedIp = Truncate(ipAddress, 15);

        profile.LastLoginDate = nowIst;
        profile.SelfLogin = 1;
        profile.IpAddress = truncatedIp;

        db.ProfileActivities.Add(new ProfileActivityEntity
        {
            ProfileId = profile.Id,
            IpAddress = truncatedIp,
            LoginDate = nowIst,
            Email = string.Empty
        });

        await db.SaveChangesAsync(ct);

        var (token, expiresAt) = jwtTokenService.GenerateMemberToken(profile);
        return new LoginResponseDto(
            RequiresProfileSelection: false,
            AccessToken: token,
            ExpiresAt: expiresAt,
            Member: MapMember(profile),
            ProfileChoices: null);
    }

    public async Task<AuthenticatedMemberDto?> GetCurrentMemberAsync(string profileId, CancellationToken ct = default)
    {
        var profile = await db.Profiles.AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == profileId && p.Activation == "TRUE", ct);

        return profile is null ? null : MapMember(profile);
    }

    public async Task<ForgotPasswordResponseDto> RequestPasswordResetAsync(
        ForgotPasswordRequestDto request,
        CancellationToken ct = default)
    {
        var identifier = request.Identifier.Trim();
        var matches = await db.Profiles
            .Where(p => p.Activation == "TRUE"
                && (p.Id == identifier || p.Cell1 == identifier || p.Cell2 == identifier || p.Email1 == identifier))
            .ToListAsync(ct);

        List<DevResetHintDto>? devHints = environment.IsDevelopment() ? [] : null;
        var expiresAt = DateTime.UtcNow.AddMinutes(30);

        foreach (var profile in matches)
        {
            var rawToken = GenerateResetToken();
            profile.ResetTokenHash = HashToken(rawToken);
            profile.ResetTokenExpiresAt = expiresAt;

            logger.LogInformation(
                "Password reset requested for Profile {ProfileId}. Token (expires {ExpiresAt:u}): {Token}",
                profile.Id, expiresAt, rawToken);

            devHints?.Add(new DevResetHintDto(
                profile.Id,
                $"{profile.SurName} {profile.Name}".Trim(),
                rawToken));
        }

        if (matches.Count > 0)
        {
            await db.SaveChangesAsync(ct);
        }

        return new ForgotPasswordResponseDto(
            "If an active profile matches that ID, mobile number, or email, password reset instructions have been generated.",
            devHints is { Count: > 0 } ? devHints : null);
    }

    public async Task<bool> ResetPasswordAsync(ResetPasswordRequestDto request, CancellationToken ct = default)
    {
        var profileId = request.ProfileId.Trim();
        var tokenHash = HashToken(request.Token.Trim());
        var nowUtc = DateTime.UtcNow;

        var profile = await db.Profiles
            .FirstOrDefaultAsync(p => p.Id == profileId
                && p.Activation == "TRUE"
                && p.ResetTokenHash == tokenHash
                && p.ResetTokenExpiresAt != null
                && p.ResetTokenExpiresAt > nowUtc, ct);

        if (profile is null)
        {
            return false;
        }

        profile.PasswordHash = _passwordHasher.HashPassword(profile, request.NewPassword);
        profile.LegacyPassword = string.Empty;
        profile.ResetTokenHash = null;
        profile.ResetTokenExpiresAt = null;
        profile.ModifiedDate = GetIstNow();

        await db.SaveChangesAsync(ct);
        return true;
    }

    public async Task<bool> ChangePasswordAsync(
        string profileId,
        ChangePasswordRequestDto request,
        CancellationToken ct = default)
    {
        var profile = await db.Profiles
            .FirstOrDefaultAsync(p => p.Id == profileId && p.Activation == "TRUE", ct);

        if (profile is null || !VerifyPassword(profile, request.CurrentPassword, out _))
        {
            return false;
        }

        profile.PasswordHash = _passwordHasher.HashPassword(profile, request.NewPassword);
        profile.LegacyPassword = string.Empty;
        profile.ModifiedDate = GetIstNow();

        await db.SaveChangesAsync(ct);
        return true;
    }

    private bool VerifyPassword(ProfileEntity profile, string providedPassword, out bool needsRehash)
    {
        needsRehash = false;
        if (!string.IsNullOrWhiteSpace(profile.PasswordHash))
        {
            var result = _passwordHasher.VerifyHashedPassword(profile, profile.PasswordHash, providedPassword);
            if (result == PasswordVerificationResult.SuccessRehashNeeded)
            {
                needsRehash = true;
                return true;
            }
            return result == PasswordVerificationResult.Success;
        }

        return !string.IsNullOrEmpty(profile.LegacyPassword)
            && string.Equals(profile.LegacyPassword, providedPassword, StringComparison.Ordinal);
    }

    private static AuthenticatedMemberDto MapMember(ProfileEntity p) => new(
        p.Id,
        p.SurName,
        p.Name,
        p.Gender,
        p.CasteId,
        p.ReligionId,
        p.Email1,
        p.Cell1,
        p.Verification == "TRUE",
        p.HasPhoto == 1,
        NeedsProfileCompletion(p),
        p.LastLoginDate);

    private static bool NeedsProfileCompletion(ProfileEntity p)
        => string.IsNullOrWhiteSpace(p.Gender) || p.CasteId == 0;

    private static string GenerateResetToken()
    {
        var bytes = RandomNumberGenerator.GetBytes(24);
        return Convert.ToBase64String(bytes)
            .Replace('+', '-')
            .Replace('/', '_')
            .TrimEnd('=');
    }

    private static string HashToken(string token)
    {
        var hash = SHA256.HashData(Encoding.UTF8.GetBytes(token));
        return Convert.ToHexString(hash);
    }

    private static DateTime GetIstNow()
    {
        var istZone = TimeZoneInfo.FindSystemTimeZoneById("India Standard Time");
        return TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, istZone);
    }

    private static string Truncate(string value, int maxLength)
        => value.Length <= maxLength ? value : value[..maxLength];
}
