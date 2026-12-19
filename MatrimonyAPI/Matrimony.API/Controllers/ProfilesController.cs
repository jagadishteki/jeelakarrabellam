using System.Security.Claims;
using Matrimony.API.DTOs.Profiles;
using Matrimony.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Matrimony.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class ProfilesController(IProfileSearchService searchService) : ControllerBase
{
    [HttpGet("featured")]
    [ProducesResponseType(typeof(FeaturedProfilesResponseDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<FeaturedProfilesResponseDto>> GetFeatured(CancellationToken ct)
        => Ok(await searchService.GetFeaturedProfilesAsync(ct));

    [HttpGet("featured/sidebar")]
    [ProducesResponseType(typeof(SidebarFeaturedProfilesResponseDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<SidebarFeaturedProfilesResponseDto>> GetSidebarFeatured(
        [FromQuery] string? gender = null,
        [FromQuery] byte? casteId = null,
        [FromQuery] int limit = 10,
        CancellationToken ct = default)
    {
        var viewerId = User.Identity?.IsAuthenticated == true
            ? User.FindFirstValue(ClaimTypes.NameIdentifier)
            : null;
        var viewerGender = User.Identity?.IsAuthenticated == true
            ? User.FindFirstValue("gender")
            : null;

        return Ok(await searchService.GetSidebarFeaturedProfilesAsync(
            viewerId,
            viewerGender,
            gender,
            casteId,
            limit,
            ct));
    }

    [HttpGet("search")]
    [ProducesResponseType(typeof(PagedResultDto<ProfileSummaryDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<PagedResultDto<ProfileSummaryDto>>> Search(
        [FromQuery] SearchProfilesRequestDto request,
        CancellationToken ct)
    {
        var viewerGender = User.Identity?.IsAuthenticated == true
            ? User.FindFirstValue("gender")
            : null;
        var viewerProfileId = User.Identity?.IsAuthenticated == true
            ? User.FindFirstValue(ClaimTypes.NameIdentifier)
            : null;

        return Ok(await searchService.SearchProfilesAsync(request, viewerGender, viewerProfileId, ct));
    }

    [HttpGet("saved-search")]
    [Authorize]
    [ProducesResponseType(typeof(SavedSearchDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<SavedSearchDto>> GetSavedSearch(CancellationToken ct)
    {
        var profileId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(profileId))
        {
            return Unauthorized();
        }

        var saved = await searchService.GetSavedSearchAsync(profileId, ct);
        return Ok(new SavedSearchDto(saved ?? string.Empty));
    }

    [HttpPut("saved-search")]
    [Authorize]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> SaveSearch([FromBody] SavedSearchDto request, CancellationToken ct)
    {
        var profileId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(profileId))
        {
            return Unauthorized();
        }

        var ok = await searchService.SaveSearchAsync(profileId, request.SearchJson, ct);
        if (!ok)
        {
            return BadRequest(new ProblemDetails
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "Could not save search",
                Detail = "Search criteria exceeds maximum allowed length."
            });
        }

        return Ok(new { message = "Search preferences saved." });
    }

    [HttpGet("{id}")]
    [ProducesResponseType(typeof(ProfileDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ProfileDetailDto>> GetById(string id, CancellationToken ct)
    {
        var viewerId = User.Identity?.IsAuthenticated == true
            ? User.FindFirstValue(ClaimTypes.NameIdentifier)
            : null;
        var viewerGender = User.Identity?.IsAuthenticated == true
            ? User.FindFirstValue("gender")
            : null;

        var (profile, error, statusCode) = await searchService.GetProfileDetailAsync(id, viewerId, viewerGender, ct);
        if (profile is null)
        {
            return StatusCode(statusCode, new ProblemDetails
            {
                Status = statusCode,
                Title = statusCode == StatusCodes.Status403Forbidden ? "Access restricted" : "Not found",
                Detail = error
            });
        }

        return Ok(profile);
    }

    [HttpPost("{id}/forward")]
    [ProducesResponseType(typeof(ForwardProfileResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ForwardProfileResponseDto>> ForwardProfile(
        string id,
        [FromBody] ForwardProfileRequestDto request,
        CancellationToken ct)
    {
        var (response, error, statusCode) = await searchService.ForwardProfileAsync(id, request, ct);
        if (response is null)
        {
            return StatusCode(statusCode, new ProblemDetails
            {
                Status = statusCode,
                Title = "Could not forward profile",
                Detail = error
            });
        }

        return Ok(response);
    }
}
