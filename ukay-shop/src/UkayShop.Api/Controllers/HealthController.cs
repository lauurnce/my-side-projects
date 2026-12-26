using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UkayShop.Api.Data;
using UkayShop.Api.Dtos;

namespace UkayShop.Api.Controllers;

[ApiController]
[Route("api/health")]
public class HealthController(UkayShopDbContext dbContext) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<HealthResponse>> Get(CancellationToken cancellationToken)
    {
        var productCount = await dbContext.Products.CountAsync(cancellationToken);
        return new HealthResponse(productCount);
    }
}
