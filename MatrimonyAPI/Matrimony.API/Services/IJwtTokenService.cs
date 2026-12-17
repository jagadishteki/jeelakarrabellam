using Matrimony.API.Data.Entities;

namespace Matrimony.API.Services;

public interface IJwtTokenService
{
    (string Token, DateTimeOffset ExpiresAt) GenerateMemberToken(ProfileEntity profile);
    (string Token, DateTimeOffset ExpiresAt) GenerateStaffToken(ConsultantEntity staff);
}
