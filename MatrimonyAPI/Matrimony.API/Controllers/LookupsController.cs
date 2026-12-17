using Matrimony.API.DTOs.Lookups;
using Matrimony.API.Services;
using Microsoft.AspNetCore.Mvc;

namespace Matrimony.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class LookupsController(ILookupService lookupService) : ControllerBase
{
    [HttpGet("all")]
    [ProducesResponseType(typeof(AllLookupsDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<AllLookupsDto>> GetAll(CancellationToken ct)
        => Ok(await lookupService.GetAllLookupsAsync(ct));

    [HttpGet("religions")]
    [ProducesResponseType(typeof(IReadOnlyList<LookupItemDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<LookupItemDto>>> GetReligions(CancellationToken ct)
        => Ok(await lookupService.GetReligionsAsync(ct));

    [HttpGet("castes")]
    [ProducesResponseType(typeof(IReadOnlyList<CasteDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<CasteDto>>> GetCastes([FromQuery] short? religionId, CancellationToken ct)
        => Ok(await lookupService.GetCastesAsync(religionId, ct));

    [HttpGet("gothrams")]
    [ProducesResponseType(typeof(IReadOnlyList<GothramDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<GothramDto>>> GetGothrams([FromQuery] byte? casteId, CancellationToken ct)
        => Ok(await lookupService.GetGothramsAsync(casteId, ct));

    [HttpGet("districts")]
    [ProducesResponseType(typeof(IReadOnlyList<DistrictDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<DistrictDto>>> GetDistricts([FromQuery] short? regionId, CancellationToken ct)
        => Ok(await lookupService.GetDistrictsAsync(regionId, ct));
}
