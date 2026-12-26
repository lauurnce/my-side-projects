using System.Linq.Expressions;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UkayShop.Api.Data;
using UkayShop.Api.Dtos;
using UkayShop.Api.Models.Entities;

namespace UkayShop.Api.Controllers;

[ApiController]
[Route("api/products")]
public class ProductsController(UkayShopDbContext dbContext) : ControllerBase
{
    private static readonly Expression<Func<Product, ProductResponse>> ToResponse = product =>
        new ProductResponse(
            product.ProductId,
            product.ProductName,
            product.Brand,
            product.ItemSize,
            product.ItemCondition,
            product.Price,
            product.StockQuantity,
            product.ImageUrl,
            product.Category.CategoryName);

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<ProductResponse>>> GetAll(
        [FromQuery] int? categoryId,
        [FromQuery] string? search,
        CancellationToken cancellationToken)
    {
        var products = dbContext.Products.AsNoTracking();

        if (categoryId is not null)
        {
            products = products.Where(product => product.CategoryId == categoryId);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            products = products.Where(product => product.ProductName.Contains(search.Trim()));
        }

        return await products
            .OrderBy(product => product.ProductId)
            .Select(ToResponse)
            .ToListAsync(cancellationToken);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProductResponse>> GetById(int id, CancellationToken cancellationToken)
    {
        var product = await dbContext.Products
            .AsNoTracking()
            .Where(product => product.ProductId == id)
            .Select(ToResponse)
            .FirstOrDefaultAsync(cancellationToken);

        if (product is null)
        {
            return NotFound();
        }

        return product;
    }
}
