using Matrimony.API.DTOs.Registration;

namespace Matrimony.API.Services;

public interface IRegistrationService
{
    Task<(RegisterStep1ResponseDto? Result, string? Error)> RegisterStep1Async(
        RegisterStep1RequestDto request,
        string ipAddress,
        CancellationToken ct = default);

    Task<(RegisterStep2ResponseDto? Result, string? Error)> SaveStep2PersonalAsync(
        string profileId,
        RegisterStep2RequestDto request,
        CancellationToken ct = default);

    Task<(bool Success, string? Error)> SaveStep3FamilyAsync(
        string profileId,
        RegisterStep3RequestDto request,
        CancellationToken ct = default);
}
