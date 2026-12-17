using Matrimony.API.DTOs.Profile;

namespace Matrimony.API.Services;

public interface IMyProfileService
{
    Task<MyProfileDto?> GetMyProfileAsync(string profileId, CancellationToken ct = default);

    Task<(bool Success, string? Error)> UpdateMyProfileAsync(
        string profileId,
        UpdateMyProfileRequestDto request,
        string ipAddress,
        CancellationToken ct = default);

    Task<bool> UpdatePrivacyAsync(string profileId, UpdatePrivacyRequestDto request, CancellationToken ct = default);

    Task<bool> UpdatePhotoPasswordAsync(string profileId, string? photoPassword, CancellationToken ct = default);

    Task<(PhotoItemDto? Photo, string? Error)> UploadPhotoAsync(
        string profileId,
        IFormFile file,
        string ipAddress,
        CancellationToken ct = default);

    Task<(bool Success, string? Error)> DeletePhotoAsync(string profileId, string fileName, CancellationToken ct = default);

    Task<(bool Success, string? Error)> DeleteProfileAsync(string profileId, CancellationToken ct = default);

    Task<(SendVerificationResponseDto? Response, string? Error, int StatusCode)> SendEmailVerificationAsync(
        string profileId,
        short slot,
        CancellationToken ct = default);

    Task<(bool Success, string? Error)> ConfirmEmailVerificationAsync(
        ConfirmEmailVerificationRequestDto request,
        string ipAddress,
        CancellationToken ct = default);

    Task<(SendVerificationResponseDto? Response, string? Error, int StatusCode)> SendMobileOtpAsync(
        string profileId,
        short slot,
        CancellationToken ct = default);

    Task<(bool Success, string? Error)> ConfirmMobileOtpAsync(
        string profileId,
        ConfirmMobileOtpRequestDto request,
        string ipAddress,
        CancellationToken ct = default);
}
