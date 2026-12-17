using System.Data;
using System.Globalization;
using System.Net.Mail;
using Matrimony.API.Data;
using Matrimony.API.Data.Entities;
using Matrimony.API.DTOs.Auth;
using Matrimony.API.DTOs.Registration;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Matrimony.API.Services;

public sealed class RegistrationService(
    AppDbContext db,
    IJwtTokenService jwtTokenService) : IRegistrationService
{
    private readonly PasswordHasher<ProfileEntity> _passwordHasher = new();

    public async Task<(RegisterStep1ResponseDto? Result, string? Error)> RegisterStep1Async(
        RegisterStep1RequestDto request,
        string ipAddress,
        CancellationToken ct = default)
    {
        if (!long.TryParse(request.Cell1.Trim(), out var cellNumber))
        {
            return (null, "Mobile number must be numeric.");
        }

        var isPhoneBlocked = await db.BlockedNumbers.AsNoTracking()
            .AnyAsync(b => b.Cell == cellNumber, ct);
        if (isPhoneBlocked)
        {
            return (null, "You were blocked because of misusing the site. Contact customer care at 9849744707.");
        }

        var normalizedEmail = NormalizeEmail(request.Email1);
        if (!string.IsNullOrEmpty(normalizedEmail))
        {
            var isEmailBlocked = await db.BlockedEmails.AsNoTracking()
                .AnyAsync(b => b.Email == normalizedEmail, ct);
            if (isEmailBlocked)
            {
                return (null, "This email address has been blocked. Contact customer care at 9849744707.");
            }
        }

        var nowIst = GetIstNow();
        var truncatedIp = Truncate(ipAddress, 15);
        var surName = ToTitleCase(request.SurName, 25);
        var name = ToTitleCase(request.Name, 50);

        await using var tx = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable, ct);

        var nextNo = await db.Database
            .SqlQueryRaw<int>(
                "SELECT ISNULL(MAX([idNo]), 100575) + 1 AS [Value] FROM [jeelakar_jb].[tbl_profiles] WITH (UPDLOCK, HOLDLOCK)")
            .SingleAsync(ct);

        var profileId = $"jb{nextNo}";

        var profile = new ProfileEntity
        {
            IdNo = nextNo,
            Id = profileId,
            SurName = surName,
            Name = name,
            Cell1 = request.Cell1.Trim(),
            Email1 = normalizedEmail,
            LegacyPassword = string.Empty,
            PostedById = request.PostedById,
            Open = 1,
            SelfLogin = 1,
            Contacted = 1,
            IpAddress = truncatedIp,
            CreatedDate = nowIst,
            LastLoginDate = nowIst,
            Hide = "FALSE",
            Suspend = 1,
            Verification = "FALSE",
            Activation = "TRUE",
            OccupationDetail = string.Empty
        };

        profile.PasswordHash = _passwordHasher.HashPassword(profile, request.Password);

        db.Profiles.Add(profile);

        db.Subscriptions.Add(new SubscriptionEntity
        {
            ProfileId = profileId
        });

        db.ProfileActivities.Add(new ProfileActivityEntity
        {
            ProfileId = profileId,
            IpAddress = truncatedIp,
            CreatedDate = nowIst,
            Cell = cellNumber,
            Email = string.Empty
        });

        if (!string.IsNullOrEmpty(normalizedEmail))
        {
            db.EmailVerifications.Add(new EmailVerificationEntity
            {
                ProfileId = profileId,
                Email = normalizedEmail,
                EmailNumber = 1,
                Code = Guid.NewGuid().ToString("N"),
                Type = "created",
                CreatedAt = nowIst
            });
        }

        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        var (token, expiresAt) = jwtTokenService.GenerateMemberToken(profile);
        var member = MapMember(profile);

        return (new RegisterStep1ResponseDto(profileId, token, expiresAt, member), null);
    }

    public async Task<(RegisterStep2ResponseDto? Result, string? Error)> SaveStep2PersonalAsync(
        string profileId,
        RegisterStep2RequestDto request,
        CancellationToken ct = default)
    {
        var profile = await db.Profiles
            .FirstOrDefaultAsync(p => p.Id == profileId && p.Activation == "TRUE", ct);

        if (profile is null)
        {
            return (null, "Profile not found or inactive.");
        }

        if (request.Dob.Year < 1950)
        {
            return (null, "Invalid Date of Birth.");
        }

        var todayIst = DateOnly.FromDateTime(GetIstNow());
        var age = CalculateAge(request.Dob, todayIst);

        if (request.Gender == "M" && age < 21)
        {
            return (null, "Grooms cannot register with age less than 21 years.");
        }

        if (request.Gender == "F" && age < 18)
        {
            return (null, "Brides cannot register with age less than 18 years.");
        }

        if (request.Gender == "M" && request.OccupationId == 57)
        {
            return (null, "Grooms cannot register without an occupation.");
        }

        if (request.Gender == "M" && request.Income <= 0)
        {
            return (null, "Grooms cannot register without income.");
        }

        var native = await db.NativeDistricts.AsNoTracking()
            .FirstOrDefaultAsync(n => n.Id == request.NativeDistrictId, ct);
        if (native is null)
        {
            return (null, "Invalid native district selected.");
        }

        var padam = Truncate(request.Padam?.Trim() ?? string.Empty, 1);
        var starPadam = request.StarId > 0
            ? Truncate($"{request.StarId}.{(string.IsNullOrEmpty(padam) ? "0" : padam)}", 4)
            : string.Empty;

        profile.Gender = request.Gender;
        profile.MaritalStatusId = request.MaritalStatusId;
        profile.ChildrenCount = request.MaritalStatusId > 1 ? request.ChildrenCount : (short)0;
        profile.ChildrenDetails = request.MaritalStatusId > 1
            ? Truncate(request.ChildrenDetails?.Trim() ?? string.Empty, 500)
            : string.Empty;
        profile.HeightId = request.HeightId;
        profile.Weight = Truncate(request.Weight?.Trim() ?? string.Empty, 2);
        profile.ComplexionId = request.ComplexionId;
        profile.BodyTypeId = request.BodyTypeId;
        profile.PhysicalStatus = request.PhysicalStatus;
        profile.PhcDetails = Truncate(request.PhcDetails?.Trim() ?? string.Empty, 500);
        profile.Dob = request.Dob;
        profile.BirthTime = Truncate(request.BirthTime?.Trim() ?? string.Empty, 10);
        profile.BirthPlace = ToTitleCase(request.BirthPlace, 50);
        profile.BirthDistrict = ToTitleCase(request.BirthDistrict, 25);
        profile.BirthState = ToTitleCase(request.BirthState, 25);
        profile.BirthCountry = ToTitleCase(request.BirthCountry, 25);
        profile.StarId = request.StarId;
        profile.Padam = padam;
        profile.StarPadam = starPadam;
        profile.RasiId = request.RasiId;
        profile.BirthDetailsNote = Truncate(request.BirthDetailsNote?.Trim() ?? string.Empty, 100);
        profile.ReligionId = request.ReligionId;
        profile.CasteId = request.CasteId;
        profile.SubCaste = ToTitleCase(request.SubCaste, 25);
        profile.Gothram = ToTitleCase(request.Gothram, 25);
        profile.Ug = ToTitleCase(request.Ug, 25);
        profile.QualificationId = request.QualificationId;
        profile.QualificationDetail = Truncate(request.QualificationDetail?.Trim() ?? string.Empty, 50);
        profile.OccupationId = request.OccupationId;
        profile.OccupationDetail = ToTitleCase(request.OccupationDetail, 50);
        profile.WorkingPlaceId = request.WorkingPlaceId;
        profile.Income = request.Income;
        profile.OfficeAddress = Truncate(request.OfficeAddress?.Trim() ?? string.Empty, 150);
        profile.OfficeCity = ToTitleCase(request.OfficeCity, 25);
        profile.OfficeDistrict = ToTitleCase(request.OfficeDistrict, 25);
        profile.OfficeState = ToTitleCase(request.OfficeState, 25);
        profile.OfficeCountry = ToTitleCase(request.OfficeCountry, 25);
        profile.AboutYourself = Truncate(request.AboutYourself?.Trim() ?? string.Empty, 250);
        profile.NativeDistrictId = request.NativeDistrictId;
        profile.RegionId = native.RegionId;
        profile.ForeignInterest = request.ForeignInterest;
        profile.Requirements = Truncate(request.Requirements?.Trim() ?? string.Empty, 150);
        profile.Suspend = 0;
        profile.ModifiedDate = GetIstNow();

        await db.SaveChangesAsync(ct);

        var (token, expiresAt) = jwtTokenService.GenerateMemberToken(profile);
        return (new RegisterStep2ResponseDto(token, expiresAt, MapMember(profile)), null);
    }

    public async Task<(bool Success, string? Error)> SaveStep3FamilyAsync(
        string profileId,
        RegisterStep3RequestDto request,
        CancellationToken ct = default)
    {
        var profile = await db.Profiles
            .FirstOrDefaultAsync(p => p.Id == profileId && p.Activation == "TRUE", ct);

        if (profile is null)
        {
            return (false, "Profile not found or inactive.");
        }

        var pvInCrores = request.PropertyUnit == "lakhs"
            ? Math.Round(request.PropertyValue / 100m, 2)
            : Math.Round(request.PropertyValue, 2);

        if (pvInCrores > 999.99m)
        {
            return (false, "Property value exceeds allowed range (max 999.99 Crores).");
        }

        var cell2 = request.Cell2?.Trim() ?? string.Empty;
        if (cell2 == profile.Cell1)
        {
            cell2 = string.Empty;
        }

        var email2 = NormalizeEmail(request.Email2);
        if (email2 == profile.Email1)
        {
            email2 = string.Empty;
        }

        var nowIst = GetIstNow();

        profile.FatherName = ToTitleCase(request.FatherName, 50);
        profile.FatherOccupation = ToTitleCase(request.FatherOccupation, 25);
        profile.FatherOccupationAddress = Truncate(request.FatherOccupationAddress?.Trim() ?? string.Empty, 100);
        profile.MotherName = ToTitleCase(request.MotherName, 50);
        profile.MotherOccupation = ToTitleCase(request.MotherOccupation, 25);
        profile.MotherOccupationAddress = Truncate(request.MotherOccupationAddress?.Trim() ?? string.Empty, 100);
        profile.BrothersCount = request.BrothersCount;
        profile.BrothersMarriedCount = request.BrothersMarriedCount;
        profile.SistersCount = request.SistersCount;
        profile.SistersMarriedCount = request.SistersMarriedCount;
        profile.FamilyDetails = Truncate(request.FamilyDetails?.Trim() ?? string.Empty, 1000);
        profile.PropertyValue = pvInCrores;
        profile.Properties = Truncate(request.Properties?.Trim() ?? string.Empty, 250);
        profile.Address = Truncate(request.Address?.Trim() ?? string.Empty, 250);
        profile.City = ToTitleCase(request.City, 25);
        profile.District = ToTitleCase(request.District, 25);
        profile.State = ToTitleCase(request.State, 25);
        profile.Country = ToTitleCase(request.Country, 25);
        profile.Cell2 = Truncate(cell2, 100);
        profile.Phone1 = Truncate(request.Phone1?.Trim() ?? string.Empty, 50);
        profile.Phone2 = Truncate(request.Phone2?.Trim() ?? string.Empty, 50);
        profile.Email2 = Truncate(email2, 50);
        profile.ModifiedDate = nowIst;

        if (!string.IsNullOrEmpty(email2))
        {
            db.EmailVerifications.Add(new EmailVerificationEntity
            {
                ProfileId = profileId,
                Email = email2,
                EmailNumber = 2,
                Code = Guid.NewGuid().ToString("N"),
                Type = "created",
                CreatedAt = nowIst
            });
        }

        await db.SaveChangesAsync(ct);
        return (true, null);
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
        string.IsNullOrWhiteSpace(p.Gender) || p.CasteId == 0,
        p.LastLoginDate);

    private static int CalculateAge(DateOnly dob, DateOnly today)
    {
        var age = today.Year - dob.Year;
        if (dob > today.AddYears(-age))
        {
            age--;
        }
        return age;
    }

    private static string NormalizeEmail(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw))
        {
            return string.Empty;
        }
        var trimmed = raw.Trim().ToLowerInvariant();
        return MailAddress.TryCreate(trimmed, out _) && trimmed.Length <= 50 ? trimmed : string.Empty;
    }

    private static string ToTitleCase(string? raw, int maxLen)
    {
        if (string.IsNullOrWhiteSpace(raw))
        {
            return string.Empty;
        }
        var title = CultureInfo.InvariantCulture.TextInfo.ToTitleCase(raw.Trim().ToLowerInvariant());
        return Truncate(title, maxLen);
    }

    private static string Truncate(string value, int maxLength)
        => value.Length <= maxLength ? value : value[..maxLength];

    private static DateTime GetIstNow()
    {
        var istZone = TimeZoneInfo.FindSystemTimeZoneById("India Standard Time");
        return TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, istZone);
    }
}
