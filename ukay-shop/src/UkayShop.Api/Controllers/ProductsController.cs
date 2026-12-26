using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Linq.Expressions;
using UkayShop.Api.Data;
using UkayShop.Api.Dtos;
using UkayShop.Api.Models.Entities;

namespace UkayShop.Api.Controllers;

[ApiController]
[Route("api/products")]
public class ProductsController(UkayShopDbContext dbContext) : ControllerBase
{
    private const string AdminRole = "Admin";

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

    [Authorize(Roles = AdminRole)]
    [HttpPost]
    public async Task<ActionResult<ProductResponse>> Create(
        ProductRequest request,
        CancellationToken cancellationToken)
    {
        var categoryName = await FindCategoryNameAsync(request.CategoryId, cancellationToken);

        if (categoryName is null)
        {
            return CategoryNotFound();
        }

        var product = new Product();
        Apply(request, product);

        dbContext.Products.Add(product);
        await dbContext.SaveChangesAsync(cancellationToken);

        var response = new ProductResponse(
            product.ProductId,
            product.ProductName,
            product.Brand,
            product.ItemSize,
            product.ItemCondition,
            product.Price,
            product.StockQuantity,
            product.ImageUrl,
            categoryName);

        return CreatedAtAction(nameof(GetById), new { id = product.ProductId }, response);
    }

    private Task<string?> FindCategoryNameAsync(int categoryId, CancellationToken cancellationToken)
    {
        return dbContext.Categories
            .AsNoTracking()
            .Where(category => category.CategoryId == categoryId)
            .Select(category => category.CategoryName)
            .FirstOrDefaultAsync(cancellationToken);
    }

    private ActionResult CategoryNotFound()
    {
        ModelState.AddModelError(nameof(ProductRequest.CategoryId), "The category does not exist.");
        return ValidationProblem(ModelState);
    }

    private static void Apply(ProductRequest request, Product product)
    {
        product.CategoryId = request.CategoryId;
        product.ProductName = request.Name.Trim();
        product.Brand = request.Brand?.Trim();
        product.ItemSize = request.Size.Trim();
        product.ItemCondition = request.Condition;
        product.Price = request.Price;
        product.StockQuantity = request.Stock;
        product.ImageUrl = request.ImageUrl?.Trim();
    }

    [Authorize(Roles = AdminRole)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(
        int id,
        ProductRequest request,
        CancellationToken cancellationToken)
    {
        var product = await dbContext.Products.FindAsync([id], cancellationToken);

        if (product is null)
        {
            return NotFound();
        }

        if (await FindCategoryNameAsync(request.CategoryId, cancellationToken) is null)
        {
            return CategoryNotFound();
        }

        Apply(request, product);
        await dbContext.SaveChangesAsync(cancellationToken);

        return NoContent();
    }

    [Authorize(Roles = AdminRole)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        var product = await dbContext.Products.FindAsync([id], cancellationToken);

        if (product is null)
        {
            return NotFound();
        }

        var isOrdered = await dbContext.OrderItems
            .AnyAsync(orderItem => orderItem.ProductId == id, cancellationToken);

        if (isOrdered)
        {
            return Problem(
                statusCode: StatusCodes.Status409Conflict,
                detail: "This product is part of an existing order and cannot be deleted.");
        }

        dbContext.Products.Remove(product);
        await dbContext.SaveChangesAsync(cancellationToken);

        return NoContent();
    }
}
