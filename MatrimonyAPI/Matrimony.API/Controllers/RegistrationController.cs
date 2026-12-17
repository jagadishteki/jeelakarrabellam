using System.Security.Claims;
using Matrimony.API.DTOs.Registration;
using Matrimony.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Matrimony.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class RegistrationController(IRegistrationService registrationService) : ControllerBase
{
    [HttpPost("step1")]
    [ProducesResponseType(typeof(RegisterStep1ResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<RegisterStep1ResponseDto>> Step1(
        [FromBody] RegisterStep1RequestDto request,
        CancellationToken ct)
    {
        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var (result, error) = await registrationService.RegisterStep1Async(request, ipAddress, ct);
        if (error is not null || result is null)
        {
            return BadRequest(new ProblemDetails
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "Registration failed",
                Detail = error
            });
        }

        return CreatedAtAction(nameof(Step1), new { id = result.ProfileId }, result);
    }

    [Authorize]
    [HttpPut("step2")]
    [ProducesResponseType(typeof(RegisterStep2ResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<RegisterStep2ResponseDto>> Step2(
        [FromBody] RegisterStep2RequestDto request,
        CancellationToken ct)
    {
        var profileId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(profileId))
        {
            return Unauthorized();
        }

        var (result, error) = await registrationService.SaveStep2PersonalAsync(profileId, request, ct);
        if (error is not null || result is null)
        {
            return BadRequest(new ProblemDetails
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "Could not save personal details",
                Detail = error
            });
        }

        return Ok(result);
    }

    [Authorize]
    [HttpPut("step3")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Step3(
        [FromBody] RegisterStep3RequestDto request,
        CancellationToken ct)
    {
        var profileId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(profileId))
        {
            return Unauthorized();
        }

        var (success, error) = await registrationService.SaveStep3FamilyAsync(profileId, request, ct);
        if (!success)
        {
            return BadRequest(new ProblemDetails
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "Could not save family details",
                Detail = error
            });
        }

        return Ok(new { message = "Family and address details saved successfully." });
    }
}
