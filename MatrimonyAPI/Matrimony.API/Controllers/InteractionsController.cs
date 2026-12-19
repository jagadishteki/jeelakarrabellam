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
}
