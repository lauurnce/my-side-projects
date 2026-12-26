using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UkayShop.Api.Data;
using UkayShop.Api.Dtos;

namespace UkayShop.Api.Controllers;

[ApiController]
[Route("api/categories")]
public class CategoriesController(UkayShopDbContext dbContext) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<CategoryResponse>>> GetAll(CancellationToken cancellationToken)
    {
        return await dbContext.Categories
            .AsNoTracking()
            .OrderBy(category => category.CategoryName)
            .Select(category => new CategoryResponse(
                category.CategoryId,
                category.CategoryName,
                category.Description))
            .ToListAsync(cancellationToken);
    }
}
