using System.Security.Claims;
using Matrimony.API.DTOs.Subscriptions;
using Matrimony.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Matrimony.API.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public sealed class SubscriptionsController(ISubscriptionService subscriptionService) : ControllerBase
{
    private string CurrentProfileId => User.FindFirstValue(ClaimTypes.NameIdentifier) ?? string.Empty;
    private string CurrentGender => User.FindFirstValue("gender") ?? string.Empty;

    [HttpGet("me")]
    [ProducesResponseType(typeof(SubscriptionStatusDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<SubscriptionStatusDto>> GetMine(CancellationToken ct)
        => Ok(await subscriptionService.GetMySubscriptionAsync(CurrentProfileId, ct));

    [HttpPost("unlock-contact/{targetId}")]
    [ProducesResponseType(typeof(UnlockedContactDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<UnlockedContactDto>> UnlockContact(string targetId, CancellationToken ct)
    {
        var (contact, error, statusCode) = await subscriptionService.UnlockContactAsync(
            CurrentProfileId, CurrentGender, targetId, ct);

        if (contact is null)
        {
            return StatusCode(statusCode, new ProblemDetails
            {
                Status = statusCode,
                Title = "Contact unlock restricted",
                Detail = error
            });
        }

        return Ok(contact);
    }

    [HttpGet("compatibility/{targetId}")]
    [ProducesResponseType(typeof(HoroscopeCompatibilityDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<HoroscopeCompatibilityDto>> CheckCompatibility(string targetId, CancellationToken ct)
        => Ok(await subscriptionService.CheckCompatibilityAsync(CurrentProfileId, targetId, ct));
}
