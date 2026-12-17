using System.Security.Claims;
using Matrimony.API.DTOs.Profile;
using Matrimony.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Matrimony.API.Controllers;

[ApiController]
[Authorize]
[Route("api/my-profile")]
public sealed class MyProfileController(IMyProfileService myProfileService) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(MyProfileDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<MyProfileDto>> Get(CancellationToken ct)
    {
        var profileId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(profileId))
        {
            return Unauthorized();
        }

        var profile = await myProfileService.GetMyProfileAsync(profileId, ct);
        return profile is null ? NotFound() : Ok(profile);
    }

    [HttpPut]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Update([FromBody] UpdateMyProfileRequestDto request, CancellationToken ct)
    {
        var profileId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(profileId))
        {
            return Unauthorized();
        }

        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var (success, error) = await myProfileService.UpdateMyProfileAsync(profileId, request, ip, ct);
        if (!success)
        {
            return BadRequest(new ProblemDetails
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "Profile update failed",
                Detail = error
            });
        }

        return Ok(new { message = "Profile updated successfully and queued for verification." });
    }

    [HttpPut("privacy")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> UpdatePrivacy([FromBody] UpdatePrivacyRequestDto request, CancellationToken ct)
    {
        var profileId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(profileId))
        {
            return Unauthorized();
        }

        var ok = await myProfileService.UpdatePrivacyAsync(profileId, request, ct);
        return ok ? Ok(new { message = "Privacy settings updated." }) : NotFound();
    }

    [HttpPut("photo-password")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> UpdatePhotoPassword(
        [FromBody] UpdatePhotoPasswordRequestDto request,
        CancellationToken ct)
    {
        var profileId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(profileId))
        {
            return Unauthorized();
        }

        var ok = await myProfileService.UpdatePhotoPasswordAsync(profileId, request.PhotoPassword, ct);
        return ok
            ? Ok(new { message = string.IsNullOrWhiteSpace(request.PhotoPassword) ? "Photo password cleared." : "Photo password updated." })
            : NotFound();
    }

    [HttpPost("photos")]
    [RequestSizeLimit(6 * 1024 * 1024)]
    [ProducesResponseType(typeof(PhotoItemDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<PhotoItemDto>> UploadPhoto(IFormFile file, CancellationToken ct)
    {
        var profileId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(profileId))
        {
            return Unauthorized();
        }

        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var (photo, error) = await myProfileService.UploadPhotoAsync(profileId, file, ip, ct);
        if (error is not null || photo is null)
        {
            return BadRequest(new ProblemDetails
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "Photo upload failed",
                Detail = error
            });
        }

        return Created(photo.Url, photo);
    }

    [HttpDelete("photos/{fileName}")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> DeletePhoto(string fileName, CancellationToken ct)
    {
        var profileId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(profileId))
        {
            return Unauthorized();
        }

        var (success, error) = await myProfileService.DeletePhotoAsync(profileId, fileName, ct);
        if (!success)
        {
            return BadRequest(new ProblemDetails
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "Could not delete photo",
                Detail = error
            });
        }

        return Ok(new { message = "Photo deleted." });
    }

    [HttpDelete]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> DeleteProfile(CancellationToken ct)
    {
        var profileId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(profileId))
        {
            return Unauthorized();
        }

        var (success, error) = await myProfileService.DeleteProfileAsync(profileId, ct);
        if (!success)
        {
            return BadRequest(new ProblemDetails
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "Could not delete profile",
                Detail = error
            });
        }

        return Ok(new { message = "Your profile has been deactivated." });
    }

    [HttpPost("verify/email/send")]
    [ProducesResponseType(typeof(SendVerificationResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<SendVerificationResponseDto>> SendEmailVerification(
        [FromBody] SendVerificationRequestDto request,
        CancellationToken ct)
    {
        var profileId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(profileId))
        {
            return Unauthorized();
        }

        var (response, error, statusCode) = await myProfileService.SendEmailVerificationAsync(profileId, request.Slot, ct);
        if (response is null)
        {
            return StatusCode(statusCode, new ProblemDetails
            {
                Status = statusCode,
                Title = "Email verification failed",
                Detail = error
            });
        }

        return Ok(response);
    }

    [AllowAnonymous]
    [HttpPost("verify/email/confirm")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ConfirmEmailVerification(
        [FromBody] ConfirmEmailVerificationRequestDto request,
        CancellationToken ct)
    {
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var (success, error) = await myProfileService.ConfirmEmailVerificationAsync(request, ip, ct);
        if (!success)
        {
            return BadRequest(new ProblemDetails
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "Email verification failed",
                Detail = error
            });
        }

        return Ok(new { message = "Your email address has been verified." });
    }

    [HttpPost("verify/mobile/send")]
    [ProducesResponseType(typeof(SendVerificationResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<SendVerificationResponseDto>> SendMobileOtp(
        [FromBody] SendVerificationRequestDto request,
        CancellationToken ct)
    {
        var profileId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(profileId))
        {
            return Unauthorized();
        }

        var (response, error, statusCode) = await myProfileService.SendMobileOtpAsync(profileId, request.Slot, ct);
        if (response is null)
        {
            return StatusCode(statusCode, new ProblemDetails
            {
                Status = statusCode,
                Title = "Mobile verification failed",
                Detail = error
            });
        }

        return Ok(response);
    }

    [HttpPost("verify/mobile/confirm")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ConfirmMobileOtp(
        [FromBody] ConfirmMobileOtpRequestDto request,
        CancellationToken ct)
    {
        var profileId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(profileId))
        {
            return Unauthorized();
        }

        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var (success, error) = await myProfileService.ConfirmMobileOtpAsync(profileId, request, ip, ct);
        if (!success)
        {
            return BadRequest(new ProblemDetails
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "OTP verification failed",
                Detail = error
            });
        }

        return Ok(new { message = "Your mobile number has been verified." });
    }
}
