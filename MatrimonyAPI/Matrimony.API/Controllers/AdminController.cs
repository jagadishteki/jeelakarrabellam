using System.Security.Claims;
using Matrimony.API.DTOs.Admin;
using Matrimony.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Matrimony.API.Controllers;

[ApiController]
[Route("api/admin")]
public sealed class AdminController(IAdminService adminService) : ControllerBase
{
    [HttpPost("login")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(AdminLoginResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<AdminLoginResponseDto>> Login(
        [FromBody] AdminLoginRequestDto request,
        CancellationToken ct)
    {
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var res = await adminService.LoginAsync(request, ip, ct);
        if (res is null)
        {
            return Unauthorized(new ProblemDetails
            {
                Status = StatusCodes.Status401Unauthorized,
                Title = "Staff login failed",
                Detail = "Invalid username, password, or security code."
            });
        }
        return Ok(res);
    }

    [HttpGet("pending-verification")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<IReadOnlyList<PendingProfileDto>>> GetPending(CancellationToken ct)
        => Ok(await adminService.GetPendingVerificationAsync(ct));

    [HttpPost("profiles/{id}/verify")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> VerifyProfile(
        string id,
        [FromBody] VerifyProfileRequestDto request,
        CancellationToken ct)
    {
        var ok = await adminService.VerifyProfileAsync(id, request.Approved, ct);
        return ok ? Ok(new { message = request.Approved ? "Profile approved." : "Profile rejected/suspended." }) : NotFound();
    }

    [HttpGet("subscriptions/recent")]
    [Authorize(Roles = "Maintenance")]
    public async Task<ActionResult<IReadOnlyList<RecentSubscriptionDto>>> GetRecentSubscriptions(CancellationToken ct)
        => Ok(await adminService.GetRecentSubscriptionsAsync(ct));

    [HttpPost("subscriptions/activate")]
    [Authorize(Roles = "Maintenance")]
    public async Task<IActionResult> ActivateSubscriptions(
        [FromBody] ActivateSubscriptionRequestDto request,
        CancellationToken ct)
    {
        var (updated, notFound) = await adminService.ActivateSubscriptionsAsync(request, ct);
        return Ok(new { updatedCount = updated, notFoundIds = notFound });
    }

    [HttpGet("blocklist")]
    [Authorize(Roles = "Maintenance")]
    public async Task<ActionResult<BlocklistResponseDto>> GetBlocklist(CancellationToken ct)
        => Ok(await adminService.GetBlocklistAsync(ct));

    [HttpPost("blocklist")]
    [Authorize(Roles = "Maintenance")]
    public async Task<IActionResult> UpdateBlocklist([FromBody] BlockActionRequestDto request, CancellationToken ct)
    {
        var (success, message) = await adminService.UpdateBlocklistAsync(request, ct);
        if (!success)
        {
            return BadRequest(new ProblemDetails { Status = 400, Title = "Blocklist update failed", Detail = message });
        }
        return Ok(new { message });
    }

    [HttpGet("featured-slots")]
    [Authorize(Roles = "Maintenance")]
    public async Task<ActionResult<IReadOnlyList<FeaturedSlotDto>>> GetFeaturedSlots(CancellationToken ct)
        => Ok(await adminService.GetFeaturedSlotsAsync(ct));

    [HttpPut("featured-slots/{sno:int}")]
    [Authorize(Roles = "Maintenance")]
    public async Task<IActionResult> UpdateFeaturedSlot(
        short sno,
        [FromBody] UpdateFeaturedSlotRequestDto request,
        CancellationToken ct)
    {
        var ok = await adminService.UpdateFeaturedSlotAsync(sno, request, ct);
        return ok ? Ok(new { message = "Featured slot updated." }) : NotFound();
    }

    [HttpGet("success-stories")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<IReadOnlyList<SuccessStoryDto>>> GetAllStories(CancellationToken ct)
        => Ok(await adminService.GetSuccessStoriesAsync(onlyDisplayed: false, ct));

    [HttpGet("/api/success-stories")]
    [AllowAnonymous]
    public async Task<ActionResult<IReadOnlyList<SuccessStoryDto>>> GetPublicStories(CancellationToken ct)
        => Ok(await adminService.GetSuccessStoriesAsync(onlyDisplayed: true, ct));

    [HttpPost("success-stories")]
    [Authorize(Roles = "Maintenance")]
    public async Task<ActionResult<SuccessStoryDto>> CreateStory(
        [FromBody] CreateSuccessStoryRequestDto request,
        CancellationToken ct)
    {
        var staffIdRaw = User.FindFirstValue(ClaimTypes.NameIdentifier);
        byte.TryParse(staffIdRaw, out var staffId);
        return Ok(await adminService.CreateSuccessStoryAsync(staffId, request, ct));
    }

    [HttpPut("success-stories/{sno:int}/toggle")]
    [Authorize(Roles = "Maintenance")]
    public async Task<IActionResult> ToggleStory(int sno, [FromQuery] bool display, CancellationToken ct)
    {
        var ok = await adminService.ToggleSuccessStoryAsync(sno, display, ct);
        return ok ? Ok(new { message = "Updated display status." }) : NotFound();
    }
}
