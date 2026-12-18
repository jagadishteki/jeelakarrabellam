using System.Security.Claims;
using Matrimony.API.DTOs.Interactions;
using Matrimony.API.DTOs.Profiles;
using Matrimony.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Matrimony.API.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public sealed class InteractionsController(IInteractionService interactionService) : ControllerBase
{
    private string CurrentProfileId => User.FindFirstValue(ClaimTypes.NameIdentifier) ?? string.Empty;
    private string CurrentGender => User.FindFirstValue("gender") ?? string.Empty;

    [HttpGet("status/{targetId}")]
    [ProducesResponseType(typeof(ProfileInteractionStatusDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<ProfileInteractionStatusDto>> GetStatus(string targetId, CancellationToken ct)
        => Ok(await interactionService.GetInteractionStatusAsync(CurrentProfileId, targetId, ct));

    [HttpGet("shortlist")]
    [ProducesResponseType(typeof(IReadOnlyList<InteractionProfileItemDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<InteractionProfileItemDto>>> GetShortlist(CancellationToken ct)
        => Ok(await interactionService.GetShortlistedAsync(CurrentProfileId, ct));

    [HttpPost("shortlist/search")]
    [ProducesResponseType(typeof(PagedResultDto<InteractionProfileItemDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<PagedResultDto<InteractionProfileItemDto>>> SearchShortlist(
        [FromBody] SearchProfilesRequestDto request,
        CancellationToken ct)
        => Ok(await interactionService.SearchShortlistedAsync(CurrentProfileId, request, ct));

    [HttpPost("shortlist/{targetId}")]
    public async Task<IActionResult> AddShortlist(string targetId, CancellationToken ct)
    {
        var (success, error) = await interactionService.AddShortlistAsync(CurrentProfileId, CurrentGender, targetId, ct);
        if (!success)
        {
            return BadRequest(new ProblemDetails { Status = 400, Title = "Shortlist failed", Detail = error });
        }
        return Ok(new { message = "Profile added to shortlist." });
    }

    [HttpDelete("shortlist/{targetId}")]
    public async Task<IActionResult> RemoveShortlist(string targetId, CancellationToken ct)
    {
        var removed = await interactionService.RemoveShortlistAsync(CurrentProfileId, targetId, ct);
        return removed ? Ok(new { message = "Removed from shortlist." }) : NotFound();
    }

    [HttpPost("express-interest/{targetId}")]
    public async Task<IActionResult> ExpressInterest(string targetId, CancellationToken ct)
    {
        var (success, message, error) = await interactionService.ExpressInterestAsync(
            CurrentProfileId, CurrentGender, targetId, ct);
        if (!success)
        {
            return BadRequest(new ProblemDetails { Status = 400, Title = "Express interest failed", Detail = error });
        }
        return Ok(new { message });
    }

    [HttpGet("interests")]
    [ProducesResponseType(typeof(IReadOnlyList<InteractionProfileItemDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<InteractionProfileItemDto>>> GetInterests(
        [FromQuery] string box = "received",
        CancellationToken ct = default)
        => Ok(await interactionService.GetInterestsAsync(CurrentProfileId, box, ct));

    [HttpPost("interests/{targetId}/respond")]
    public async Task<IActionResult> RespondInterest(
        string targetId,
        [FromBody] RespondInterestRequestDto request,
        CancellationToken ct)
    {
        var (success, error) = await interactionService.RespondInterestAsync(
            CurrentProfileId, targetId, request.Action, ct);
        if (!success)
        {
            return BadRequest(new ProblemDetails { Status = 400, Title = "Action failed", Detail = error });
        }
        return Ok(new { message = $"Interest {request.Action}ed." });
    }

    [HttpGet("viewed")]
    [ProducesResponseType(typeof(IReadOnlyList<InteractionProfileItemDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<InteractionProfileItemDto>>> GetViewed(CancellationToken ct)
        => Ok(await interactionService.GetViewedAsync(CurrentProfileId, ct));

    [HttpPost("viewed/search")]
    [ProducesResponseType(typeof(PagedResultDto<InteractionProfileItemDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<PagedResultDto<InteractionProfileItemDto>>> SearchViewed(
        [FromBody] SearchProfilesRequestDto request,
        CancellationToken ct)
        => Ok(await interactionService.SearchViewedAsync(CurrentProfileId, request, ct));

    [HttpGet("compare")]
    [ProducesResponseType(typeof(IReadOnlyList<ProfileDetailDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<ProfileDetailDto>>> Compare(
        [FromQuery] string ids,
        CancellationToken ct)
    {
        var parsed = (ids ?? string.Empty).Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        return Ok(await interactionService.CompareProfilesAsync(CurrentProfileId, CurrentGender, parsed, ct));
    }

    [HttpPost("report/{targetId}")]
    public async Task<IActionResult> ReportProfile(
        string targetId,
        [FromBody] ReportProfileRequestDto request,
        CancellationToken ct)
    {
        var (success, error) = await interactionService.ReportProfileAsync(CurrentProfileId, targetId, request, ct);
        if (!success)
        {
            return BadRequest(new ProblemDetails { Status = 400, Title = "Report failed", Detail = error });
        }
        return Ok(new { message = "Report submitted successfully." });
    }

    [HttpPost("requests/{targetId}")]
    public async Task<IActionResult> SendRequest(
        string targetId,
        [FromBody] CreateProfileRequestDto request,
        CancellationToken ct)
    {
        var (success, error) = await interactionService.SendProfileRequestAsync(
            CurrentProfileId, targetId, request.RequestType, ct);
        if (!success)
        {
            return BadRequest(new ProblemDetails { Status = 400, Title = "Request failed", Detail = error });
        }
        return Ok(new { message = "Request sent successfully." });
    }

    [HttpGet("requests")]
    public async Task<IActionResult> GetRequests(CancellationToken ct)
    {
        var (sent, received) = await interactionService.GetProfileRequestsAsync(CurrentProfileId, ct);
        return Ok(new { sent, received });
    }
}
