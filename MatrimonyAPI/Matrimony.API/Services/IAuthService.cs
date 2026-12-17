using Matrimony.API.DTOs.Auth;

namespace Matrimony.API.Services;

public interface IAuthService
{
    Task<LoginResponseDto?> LoginAsync(LoginRequestDto request, string ipAddress, CancellationToken ct = default);
    Task<AuthenticatedMemberDto?> GetCurrentMemberAsync(string profileId, CancellationToken ct = default);
    Task<ForgotPasswordResponseDto> RequestPasswordResetAsync(ForgotPasswordRequestDto request, CancellationToken ct = default);
    Task<bool> ResetPasswordAsync(ResetPasswordRequestDto request, CancellationToken ct = default);
    Task<bool> ChangePasswordAsync(string profileId, ChangePasswordRequestDto request, CancellationToken ct = default);
}
