using Matrimony.API.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Matrimony.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class HealthController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status503ServiceUnavailable)]
    public async Task<IActionResult> Get(CancellationToken ct)
    {
        var canConnect = await db.Database.CanConnectAsync(ct);
        if (!canConnect)
        {
            return StatusCode(StatusCodes.Status503ServiceUnavailable, new
            {
                status = "Unhealthy",
                database = "Disconnected",
                timestamp = DateTimeOffset.UtcNow
            });
        }

        var profileCount = await db.Database
            .SqlQueryRaw<int>("SELECT COUNT(*) AS [Value] FROM [jeelakar_jb].[tbl_profiles]")
            .SingleAsync(ct);

        return Ok(new
        {
            status = "Healthy",
            database = "Connected",
            profileCount,
            timestamp = DateTimeOffset.UtcNow
        });
    }
}
