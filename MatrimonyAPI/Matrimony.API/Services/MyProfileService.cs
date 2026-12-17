using System.Globalization;
using System.Net;
using System.Security.Cryptography;
using System.Text.RegularExpressions;
using Matrimony.API.Data;
using Matrimony.API.Data.Entities;
using Matrimony.API.DTOs.Profile;
using Matrimony.API.Options;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Options;

namespace Matrimony.API.Services;

public sealed partial class MyProfileService(
    AppDbContext db,
    IOptions<StorageOptions> storageOptions,
    IOptions<NotificationOptions> notificationOptions,
    IMemoryCache cache,
    INotificationSender notificationSender,
    IHostEnvironment hostEnv) : IMyProfileService
{
    private const int MaxPhotosPerProfile = 2;
    private const long MaxPhotoBytes = 5 * 1024 * 1024;
    private static readonly HashSet<string> AllowedExtensions = new(StringComparer.OrdinalIgnoreCase) { ".jpg", ".jpeg", ".png", ".webp" };
    private static readonly HashSet<string> SystemPhotoFiles = new(StringComparer.OrdinalIgnoreCase)
    {
        "Thumbs.db", "thumb.jpg", "thumbnail.jpg", "thumbnail1.jpg", "thumbnail2.jpg"
    };

    private readonly string _uploadRoot = storageOptions.Value.UploadRootPath;

    public async Task<MyProfileDto?> GetMyProfileAsync(string profileId, CancellationToken ct = default)
    {
        var p = await db.Profiles.AsNoTracking()
            .FirstOrDefaultAsync(x => x.Id == profileId && x.Activation == "TRUE", ct);

        if (p is null)
        {
            return null;
        }

        var photos = ListUserPhotos(p.Id);

        return new MyProfileDto(
            p.Id,
            p.SurName,
            p.Name,
            p.Gender,
            p.MaritalStatusId,
            p.ChildrenCount,
            p.ChildrenDetails,
            p.HeightId,
            p.Weight,
            p.ComplexionId,
            p.BodyTypeId,
            p.PhysicalStatus,
            p.PhcDetails,
            p.Dob,
            p.BirthTime,
            p.BirthPlace,
            p.BirthDistrict,
            p.BirthState,
            p.BirthCountry,
            p.StarId,
            p.Padam,
            p.RasiId,
            p.BirthDetailsNote,
            p.ReligionId,
            p.CasteId,
            p.SubCaste,
            p.Gothram,
            p.Ug,
            p.QualificationId,
            p.QualificationDetail,
            p.OccupationId,
            p.OccupationDetail ?? string.Empty,
            p.WorkingPlaceId,
            p.Income,
            p.OfficeAddress,
            p.OfficeCity,
            p.OfficeDistrict,
            p.OfficeState,
            p.OfficeCountry,
            p.AboutYourself,
            p.NativeDistrictId,
            p.ForeignInterest,
            p.Requirements,
            p.FatherName,
            p.FatherOccupation,
            p.FatherOccupationAddress,
            p.MotherName,
            p.MotherOccupation,
            p.MotherOccupationAddress,
            p.BrothersCount,
            p.BrothersMarriedCount,
            p.SistersCount,
            p.SistersMarriedCount,
            p.FamilyDetails,
            p.PropertyValue,
            p.Properties,
            p.Address,
            p.City,
            p.District,
            p.State,
            p.Country,
            p.Phone1,
            p.Phone2,
            p.Cell1,
            p.Cell2,
            p.Email1,
            p.Email2,
            p.Cell1Verified == 1,
            p.Cell2Verified == 1,
            p.Email1Verified == 1,
            p.Email2Verified == 1,
            p.PostedById,
            p.Verification == "TRUE",
            p.Hide == "TRUE",
            p.Open == 1,
            p.PhotoPassword,
            p.HasPhoto == 1 || photos.Count > 0,
            p.CreatedDate,
            photos);
    }

    public async Task<(bool Success, string? Error)> UpdateMyProfileAsync(
        string profileId,
        UpdateMyProfileRequestDto request,
        string ipAddress,
        CancellationToken ct = default)
    {
        var p = await db.Profiles
            .FirstOrDefaultAsync(x => x.Id == profileId && x.Activation == "TRUE", ct);

        if (p is null)
        {
            return (false, "Profile not found.");
        }

        var effectiveGender = string.IsNullOrWhiteSpace(p.Gender)
            ? request.Gender
            : p.Gender;

        if (effectiveGender is not ("M" or "F"))
        {
            return (false, "Gender is required.");
        }

        if (request.Dob.Year < 1950)
        {
            return (false, "Invalid Date of Birth.");
        }

        var todayIst = DateOnly.FromDateTime(GetIstNow());
        var age = CalculateAge(request.Dob, todayIst);
        if (effectiveGender == "M" && age < 21)
        {
            return (false, "Grooms must be at least 21 years old.");
        }
        if (effectiveGender == "F" && age < 18)
        {
            return (false, "Brides must be at least 18 years old.");
        }

        var native = await db.NativeDistricts.AsNoTracking()
            .FirstOrDefaultAsync(n => n.Id == request.NativeDistrictId, ct);
        if (native is null)
        {
            return (false, "Invalid native district.");
        }

        var pvInCrores = request.PropertyUnit == "lakhs"
            ? Math.Round(request.PropertyValue / 100m, 2)
            : Math.Round(request.PropertyValue, 2);

        if (pvInCrores > 999.99m)
        {
            return (false, "Property value exceeds allowed limit.");
        }

        var padam = Truncate(request.Padam?.Trim() ?? string.Empty, 1);
        var starPadam = request.StarId > 0
            ? Truncate($"{request.StarId}.{(string.IsNullOrEmpty(padam) ? "0" : padam)}", 4)
            : string.Empty;

        var nowIst = GetIstNow();
        var truncatedIp = Truncate(ipAddress, 15);

        p.SurName = ToTitleCase(request.SurName, 25);
        p.Name = ToTitleCase(request.Name, 50);
        p.Gender = effectiveGender;
        p.MaritalStatusId = request.MaritalStatusId;
        p.ChildrenCount = request.MaritalStatusId > 1 ? request.ChildrenCount : (short)0;
        p.ChildrenDetails = request.MaritalStatusId > 1
            ? Truncate(request.ChildrenDetails?.Trim() ?? string.Empty, 500)
            : string.Empty;
        p.HeightId = request.HeightId;
        p.Weight = Truncate(request.Weight?.Trim() ?? string.Empty, 2);
        p.ComplexionId = request.ComplexionId;
        p.BodyTypeId = request.BodyTypeId;
        p.PhysicalStatus = request.PhysicalStatus;
        p.PhcDetails = Truncate(request.PhcDetails?.Trim() ?? string.Empty, 500);
        p.Dob = request.Dob;
        p.BirthTime = Truncate(request.BirthTime?.Trim() ?? string.Empty, 10);
        p.BirthPlace = ToTitleCase(request.BirthPlace, 50);
        p.BirthDistrict = ToTitleCase(request.BirthDistrict, 25);
        p.BirthState = ToTitleCase(request.BirthState, 25);
        p.BirthCountry = ToTitleCase(request.BirthCountry, 25);
        p.StarId = request.StarId;
        p.Padam = padam;
        p.StarPadam = starPadam;
        p.RasiId = request.RasiId;
        p.BirthDetailsNote = Truncate(request.BirthDetailsNote?.Trim() ?? string.Empty, 100);
        p.ReligionId = request.ReligionId;
        p.CasteId = request.CasteId;
        p.SubCaste = ToTitleCase(request.SubCaste, 25);
        p.Gothram = ToTitleCase(request.Gothram, 25);
        p.Ug = ToTitleCase(request.Ug, 25);
        p.QualificationId = request.QualificationId;
        p.QualificationDetail = Truncate(request.QualificationDetail?.Trim() ?? string.Empty, 50);
        p.OccupationId = request.OccupationId;
        p.OccupationDetail = ToTitleCase(request.OccupationDetail, 50);
        p.WorkingPlaceId = request.WorkingPlaceId;
        p.Income = request.Income;
        p.OfficeAddress = Truncate(request.OfficeAddress?.Trim() ?? string.Empty, 150);
        p.OfficeCity = ToTitleCase(request.OfficeCity, 25);
        p.OfficeDistrict = ToTitleCase(request.OfficeDistrict, 25);
        p.OfficeState = ToTitleCase(request.OfficeState, 25);
        p.OfficeCountry = ToTitleCase(request.OfficeCountry, 25);
        p.AboutYourself = Truncate(request.AboutYourself?.Trim() ?? string.Empty, 250);
        p.NativeDistrictId = request.NativeDistrictId;
        p.RegionId = native.RegionId;
        p.ForeignInterest = request.ForeignInterest;
        p.Requirements = Truncate(request.Requirements?.Trim() ?? string.Empty, 150);
        p.FatherName = ToTitleCase(request.FatherName, 50);
        p.FatherOccupation = ToTitleCase(request.FatherOccupation, 25);
        p.FatherOccupationAddress = Truncate(request.FatherOccupationAddress?.Trim() ?? string.Empty, 100);
        p.MotherName = ToTitleCase(request.MotherName, 50);
        p.MotherOccupation = ToTitleCase(request.MotherOccupation, 25);
        p.MotherOccupationAddress = Truncate(request.MotherOccupationAddress?.Trim() ?? string.Empty, 100);
        p.BrothersCount = request.BrothersCount;
        p.BrothersMarriedCount = request.BrothersMarriedCount;
        p.SistersCount = request.SistersCount;
        p.SistersMarriedCount = request.SistersMarriedCount;
        p.FamilyDetails = Truncate(request.FamilyDetails?.Trim() ?? string.Empty, 1000);
        p.PropertyValue = pvInCrores;
        p.Properties = Truncate(request.Properties?.Trim() ?? string.Empty, 250);
        p.Address = Truncate(request.Address?.Trim() ?? string.Empty, 250);
        p.City = ToTitleCase(request.City, 25);
        p.District = ToTitleCase(request.District, 25);
        p.State = ToTitleCase(request.State, 25);
        p.Country = ToTitleCase(request.Country, 25);
        p.Phone1 = Truncate(request.Phone1?.Trim() ?? string.Empty, 50);
        p.Phone2 = Truncate(request.Phone2?.Trim() ?? string.Empty, 50);
        p.PostedById = request.PostedById;
        p.ModifiedDate = nowIst;
        p.Suspend = 0;
        p.Verification = "FALSE";

        db.ProfileActivities.Add(new ProfileActivityEntity
        {
            ProfileId = p.Id,
            IpAddress = truncatedIp,
            ModifiedDate = nowIst
        });

        await db.SaveChangesAsync(ct);
        return (true, null);
    }

    public async Task<bool> UpdatePrivacyAsync(string profileId, UpdatePrivacyRequestDto request, CancellationToken ct = default)
    {
        var p = await db.Profiles
            .FirstOrDefaultAsync(x => x.Id == profileId && x.Activation == "TRUE", ct);
        if (p is null)
        {
            return false;
        }

        p.Hide = request.IsHidden ? "TRUE" : "FALSE";
        p.Open = request.IsContactVisible ? (short)1 : (short)0;
        p.ModifiedDate = GetIstNow();

        await db.SaveChangesAsync(ct);
        return true;
    }

    public async Task<bool> UpdatePhotoPasswordAsync(string profileId, string? photoPassword, CancellationToken ct = default)
    {
        var p = await db.Profiles
            .FirstOrDefaultAsync(x => x.Id == profileId && x.Activation == "TRUE", ct);
        if (p is null)
        {
            return false;
        }

        p.PhotoPassword = Truncate(photoPassword?.Trim() ?? string.Empty, 25);
        p.ModifiedDate = GetIstNow();

        await db.SaveChangesAsync(ct);
        return true;
    }

    public async Task<(PhotoItemDto? Photo, string? Error)> UploadPhotoAsync(
        string profileId,
        IFormFile file,
        string ipAddress,
        CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(_uploadRoot))
        {
            return (null, "Upload storage path is not configured.");
        }

        if (file.Length == 0 || file.Length > MaxPhotoBytes)
        {
            return (null, "Photo must be between 1 byte and 5 MB.");
        }

        var ext = Path.GetExtension(file.FileName);
        if (!AllowedExtensions.Contains(ext))
        {
            return (null, "Only JPG, JPEG, PNG, or WEBP images are allowed.");
        }

        var p = await db.Profiles
            .FirstOrDefaultAsync(x => x.Id == profileId && x.Activation == "TRUE", ct);
        if (p is null)
        {
            return (null, "Profile not found.");
        }

        var existing = ListUserPhotos(profileId);
        if (existing.Count >= MaxPhotosPerProfile)
        {
            return (null, $"You can upload up to {MaxPhotosPerProfile} photos.");
        }

        var profileDir = GetSafeProfileDir(profileId);
        Directory.CreateDirectory(profileDir);

        var baseName = NonAlnumRegex().Replace(Path.GetFileNameWithoutExtension(file.FileName), "");
        if (string.IsNullOrWhiteSpace(baseName))
        {
            baseName = "photo";
        }
        var targetName = $"{baseName}_{DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()}{ext.ToLowerInvariant()}";
        var targetPath = Path.Combine(profileDir, targetName);

        await using (var stream = File.Create(targetPath))
        {
            await file.CopyToAsync(stream, ct);
        }

        var thumbnailPath = Path.Combine(profileDir, "thumbnail.jpg");
        if (!File.Exists(thumbnailPath))
        {
            File.Copy(targetPath, thumbnailPath, overwrite: true);
        }

        var nowIst = GetIstNow();
        p.HasPhoto = 1;
        p.ModifiedDate = nowIst;
        p.Verification = "FALSE";

        db.ProfileActivities.Add(new ProfileActivityEntity
        {
            ProfileId = profileId,
            IpAddress = Truncate(ipAddress, 15),
            PhotoDate = nowIst
        });

        await db.SaveChangesAsync(ct);

        return (new PhotoItemDto(targetName, $"/uploads/{profileId}/{targetName}"), null);
    }

    public async Task<(bool Success, string? Error)> DeletePhotoAsync(
        string profileId,
        string fileName,
        CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(_uploadRoot))
        {
            return (false, "Upload storage path is not configured.");
        }

        var safeName = Path.GetFileName(fileName);
        if (string.IsNullOrEmpty(safeName) || SystemPhotoFiles.Contains(safeName))
        {
            return (false, "Invalid photo filename.");
        }

        var profileDir = GetSafeProfileDir(profileId);
        var fullTarget = Path.GetFullPath(Path.Combine(profileDir, safeName));
        if (!fullTarget.StartsWith(profileDir + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase))
        {
            return (false, "Invalid photo path.");
        }

        if (!File.Exists(fullTarget))
        {
            return (false, "Photo not found.");
        }

        File.Delete(fullTarget);

        var remaining = ListUserPhotos(profileId);
        var p = await db.Profiles.FirstOrDefaultAsync(x => x.Id == profileId && x.Activation == "TRUE", ct);
        if (p is not null)
        {
            p.ModifiedDate = GetIstNow();
            if (remaining.Count == 0)
            {
                p.HasPhoto = 0;
                var thumb = Path.Combine(profileDir, "thumbnail.jpg");
                if (File.Exists(thumb))
                {
                    File.Delete(thumb);
                }
            }
            await db.SaveChangesAsync(ct);
        }

        return (true, null);
    }

    public async Task<(bool Success, string? Error)> DeleteProfileAsync(string profileId, CancellationToken ct = default)
    {
        var p = await db.Profiles
            .FirstOrDefaultAsync(x => x.Id == profileId && x.Activation == "TRUE", ct);

        if (p is null)
        {
            return (false, "Profile not found.");
        }

        var nowIst = GetIstNow();
        if (p.CreatedDate.HasValue && p.CreatedDate.Value.AddDays(90) > nowIst)
        {
            return (false, "You can delete your profile only after 3 months (90 days) from creation.");
        }

        await using var tx = await db.Database.BeginTransactionAsync(ct);

        p.Activation = "FALSE";
        p.ModifiedDate = nowIst;
        await db.SaveChangesAsync(ct);

        await db.Database.ExecuteSqlInterpolatedAsync(
            $"UPDATE [jeelakar_jb].[tbl_paidmembers] SET [status] = 1 WHERE [id] = {profileId}", ct);
        await db.Database.ExecuteSqlInterpolatedAsync(
            $"UPDATE [jeelakar_jb].[tbl_history] SET [conclusion] = 3 WHERE [id] = {profileId} OR [client] = {profileId}", ct);
        await db.Database.ExecuteSqlInterpolatedAsync(
            $"UPDATE [jeelakar_jb].[tbl_pendingwork] SET [pending] = 0 WHERE [id] = {profileId}", ct);
        await db.Database.ExecuteSqlInterpolatedAsync(
            $"UPDATE [jeelakar_jb].[tbl_shortlisted] SET [idAct] = 0 WHERE [id] = {profileId}", ct);
        await db.Database.ExecuteSqlInterpolatedAsync(
            $"UPDATE [jeelakar_jb].[tbl_shortlisted] SET [clientAct] = 0 WHERE [client] = {profileId}", ct);
        await db.Database.ExecuteSqlInterpolatedAsync(
            $"UPDATE [jeelakar_jb].[tbl_requests] SET [idAct] = 0 WHERE [id] = {profileId}", ct);
        await db.Database.ExecuteSqlInterpolatedAsync(
            $"UPDATE [jeelakar_jb].[tbl_requests] SET [clientAct] = 0 WHERE [client] = {profileId}", ct);

        await tx.CommitAsync(ct);
        return (true, null);
    }

    public async Task<(SendVerificationResponseDto? Response, string? Error, int StatusCode)> SendEmailVerificationAsync(
        string profileId,
        short slot,
        CancellationToken ct = default)
    {
        if (slot is not (1 or 2))
        {
            return (null, "Invalid email slot.", StatusCodes.Status400BadRequest);
        }

        var profile = await db.Profiles
            .FirstOrDefaultAsync(p => p.Id == profileId && p.Activation == "TRUE", ct);

        if (profile is null)
        {
            return (null, "Profile not found.", StatusCodes.Status404NotFound);
        }

        var email = (slot == 1 ? profile.Email1 : profile.Email2).Trim();
        if (string.IsNullOrWhiteSpace(email))
        {
            return (null, $"Email {slot} is not set on your profile.", StatusCodes.Status400BadRequest);
        }

        var isBlocked = await db.BlockedEmails.AsNoTracking()
            .AnyAsync(b => b.Email == email, ct);

        if (isBlocked)
        {
            if (slot == 1)
            {
                profile.Email1 = string.Empty;
                profile.Email1Verified = 0;
            }
            else
            {
                profile.Email2 = string.Empty;
                profile.Email2Verified = 0;
            }
            await db.SaveChangesAsync(ct);
            return (null, "This email is blocked due to site policy. Please contact customer care.", StatusCodes.Status403Forbidden);
        }

        var token = Convert.ToHexString(RandomNumberGenerator.GetBytes(16)).ToLowerInvariant();
        var nowIst = GetIstNow();

        var existing = await db.EmailVerifications
            .Where(e => e.ProfileId == profileId && e.EmailNumber == slot)
            .ToListAsync(ct);

        if (existing.Count > 0)
        {
            db.EmailVerifications.RemoveRange(existing);
        }

        db.EmailVerifications.Add(new EmailVerificationEntity
        {
            ProfileId = profileId,
            Email = Truncate(email, 50),
            EmailNumber = slot,
            Code = token,
            Type = "verify",
            CreatedAt = nowIst
        });
        await db.SaveChangesAsync(ct);

        var frontendBase = notificationOptions.Value.FrontendBaseUrl.TrimEnd('/');
        var verifyUrl = $"{frontendBase}/verify-email?id={Uri.EscapeDataString(profileId)}&no={slot}&code={Uri.EscapeDataString(token)}";
        var encodedEmail = WebUtility.HtmlEncode(email);
        var encodedUrl = WebUtility.HtmlEncode(verifyUrl);

        var htmlBody = $"""
            <div style="font-family:Segoe UI,Arial,sans-serif;max-width:560px;color:#1e293b">
              <h2 style="color:#991b1b">Jeelakarrabellam Matrimony - Email Verification</h2>
              <p>Click the button below to verify your email address <strong>{encodedEmail}</strong> for profile <strong>{WebUtility.HtmlEncode(profileId)}</strong>:</p>
              <p style="margin:20px 0"><a href="{encodedUrl}" style="background:#b91c1c;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Verify Email Address</a></p>
              <p style="font-size:12px;color:#64748b">Or copy this link into your browser:<br>{encodedUrl}</p>
            </div>
            """;

        var delivered = await notificationSender.SendEmailAsync(
            email,
            "Verify your email - Jeelakarrabellam Matrimony",
            htmlBody,
            ct);

        return (new SendVerificationResponseDto(
            delivered
                ? $"Verification email sent to {email}."
                : $"Verification link generated for {email} (SMTP not configured in this environment).",
            delivered,
            !delivered && hostEnv.IsDevelopment() ? token : null,
            !delivered && hostEnv.IsDevelopment() ? verifyUrl : null), null, StatusCodes.Status200OK);
    }

    public async Task<(bool Success, string? Error)> ConfirmEmailVerificationAsync(
        ConfirmEmailVerificationRequestDto request,
        string ipAddress,
        CancellationToken ct = default)
    {
        var pid = request.ProfileId.Trim();
        var code = request.Code.Trim();

        var record = await db.EmailVerifications
            .FirstOrDefaultAsync(e => e.ProfileId == pid && e.EmailNumber == request.Slot && e.Code == code, ct);

        if (record is null)
        {
            return (false, "Verification link is invalid, already used, or expired.");
        }

        var profile = await db.Profiles
            .FirstOrDefaultAsync(p => p.Id == pid && p.Activation == "TRUE", ct);

        if (profile is null)
        {
            return (false, "Profile not found.");
        }

        var email = (request.Slot == 1 ? profile.Email1 : profile.Email2).Trim();
        var isBlocked = !string.IsNullOrWhiteSpace(email) && await db.BlockedEmails.AsNoTracking()
            .AnyAsync(b => b.Email == email, ct);

        if (isBlocked)
        {
            return (false, "This email is blocked due to site policy.");
        }

        if (request.Slot == 1)
        {
            profile.Email1Verified = 1;
        }
        else
        {
            profile.Email2Verified = 1;
        }

        var allForSlot = await db.EmailVerifications
            .Where(e => e.ProfileId == pid && e.EmailNumber == request.Slot)
            .ToListAsync(ct);
        db.EmailVerifications.RemoveRange(allForSlot);

        var nowIst = GetIstNow();
        db.ProfileActivities.Add(new ProfileActivityEntity
        {
            ProfileId = pid,
            IpAddress = Truncate(ipAddress, 15),
            CreatedDate = nowIst,
            Email = Truncate(email, 50)
        });

        await db.SaveChangesAsync(ct);
        return (true, null);
    }

    public async Task<(SendVerificationResponseDto? Response, string? Error, int StatusCode)> SendMobileOtpAsync(
        string profileId,
        short slot,
        CancellationToken ct = default)
    {
        if (slot is not (1 or 2))
        {
            return (null, "Invalid mobile slot.", StatusCodes.Status400BadRequest);
        }

        var profile = await db.Profiles.AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == profileId && p.Activation == "TRUE", ct);

        if (profile is null)
        {
            return (null, "Profile not found.", StatusCodes.Status404NotFound);
        }

        var cellRaw = (slot == 1 ? profile.Cell1 : profile.Cell2).Trim();
        var digits = new string(cellRaw.Where(char.IsDigit).ToArray());
        if (string.IsNullOrWhiteSpace(digits) || !long.TryParse(digits, out var cellNum))
        {
            return (null, $"Mobile number {slot} is not a valid number.", StatusCodes.Status400BadRequest);
        }

        var isBlocked = await db.BlockedNumbers.AsNoTracking()
            .AnyAsync(b => b.Cell == cellNum, ct);

        if (isBlocked)
        {
            return (null, "This mobile number is blocked. Please contact customer care.", StatusCodes.Status403Forbidden);
        }

        var otp = RandomNumberGenerator.GetInt32(100000, 1000000).ToString(CultureInfo.InvariantCulture);
        cache.Set(BuildMobileOtpCacheKey(profileId, slot), otp, TimeSpan.FromMinutes(10));

        var message = $"Hi {Truncate(profileId, 20)}, your mobile verification code in jeelakarrabellam.com is {otp}.";
        var delivered = await notificationSender.SendSmsAsync(digits, message, ct);

        return (new SendVerificationResponseDto(
            delivered
                ? $"Verification OTP sent to {cellRaw}."
                : $"Verification OTP generated for {cellRaw} (SMS gateway not configured in this environment).",
            delivered,
            !delivered && hostEnv.IsDevelopment() ? otp : null,
            null), null, StatusCodes.Status200OK);
    }

    public async Task<(bool Success, string? Error)> ConfirmMobileOtpAsync(
        string profileId,
        ConfirmMobileOtpRequestDto request,
        string ipAddress,
        CancellationToken ct = default)
    {
        var cacheKey = BuildMobileOtpCacheKey(profileId, request.Slot);
        if (!cache.TryGetValue<string>(cacheKey, out var expectedOtp) ||
            !string.Equals(expectedOtp, request.Otp.Trim(), StringComparison.Ordinal))
        {
            return (false, "Invalid or expired OTP.");
        }

        var profile = await db.Profiles
            .FirstOrDefaultAsync(p => p.Id == profileId && p.Activation == "TRUE", ct);

        if (profile is null)
        {
            return (false, "Profile not found.");
        }

        var cellRaw = (request.Slot == 1 ? profile.Cell1 : profile.Cell2).Trim();
        var digits = new string(cellRaw.Where(char.IsDigit).ToArray());
        long.TryParse(digits, out var cellNum);

        if (request.Slot == 1)
        {
            profile.Cell1Verified = 1;
        }
        else
        {
            profile.Cell2Verified = 1;
        }

        cache.Remove(cacheKey);

        db.ProfileActivities.Add(new ProfileActivityEntity
        {
            ProfileId = profileId,
            IpAddress = Truncate(ipAddress, 15),
            CreatedDate = GetIstNow(),
            Cell = cellNum
        });

        await db.SaveChangesAsync(ct);
        return (true, null);
    }

    private static string BuildMobileOtpCacheKey(string profileId, short slot)
        => $"mobile-otp:{profileId.ToUpperInvariant()}:{slot}";

    private IReadOnlyList<PhotoItemDto> ListUserPhotos(string profileId)
    {
        if (string.IsNullOrWhiteSpace(_uploadRoot))
        {
            return [];
        }

        var dir = GetSafeProfileDir(profileId);
        if (!Directory.Exists(dir))
        {
            return [];
        }

        var primaryPhotoToken = $"{profileId}_0.jpg";

        return Directory.EnumerateFiles(dir)
            .Select(Path.GetFileName)
            .Where(name => !string.IsNullOrEmpty(name)
                && !SystemPhotoFiles.Contains(name)
                && !string.Equals(name, primaryPhotoToken, StringComparison.OrdinalIgnoreCase)
                && AllowedExtensions.Contains(Path.GetExtension(name)))
            .OrderBy(name => name)
            .Select(name => new PhotoItemDto(name!, $"/uploads/{profileId}/{name}"))
            .ToList();
    }

    private string GetSafeProfileDir(string profileId)
    {
        var safeId = Path.GetFileName(profileId);
        return Path.GetFullPath(Path.Combine(_uploadRoot, safeId));
    }

    private static int CalculateAge(DateOnly dob, DateOnly today)
    {
        var age = today.Year - dob.Year;
        if (dob > today.AddYears(-age))
        {
            age--;
        }
        return age;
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

    [GeneratedRegex("[^A-Za-z0-9\\-]")]
    private static partial Regex NonAlnumRegex();
}
