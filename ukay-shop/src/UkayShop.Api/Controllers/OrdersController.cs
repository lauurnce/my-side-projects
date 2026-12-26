using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UkayShop.Api.Data;
using UkayShop.Api.Dtos;

namespace UkayShop.Api.Controllers;

[ApiController]
[Route("api/orders")]
public class OrdersController(UkayShopDbContext dbContext) : ControllerBase
{
    private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [Authorize]
    [HttpGet("{id:int}")]
    public async Task<ActionResult<OrderDetailResponse>> GetById(int id, CancellationToken cancellationToken)
    {
        var userId = CurrentUserId;
        var isAdmin = User.IsInRole(Roles.Admin);

        var order = await dbContext.Orders
            .AsNoTracking()
            .Where(order => order.OrderId == id && (isAdmin || order.UserId == userId))
            .Select(order => new OrderDetailResponse(
                order.OrderId,
                order.User.FullName,
                order.OrderDate,
                order.ShippingAddress,
                order.OrderStatus,
                order.OrderItems
                    .Select(item => new OrderItemResponse(
                        item.ProductId,
                        item.Product.ProductName,
                        item.Quantity,
                        item.UnitPrice))
                    .ToList(),
                order.Payment == null
                    ? null
                    : new PaymentResponse(
                        order.Payment.PaymentMethod,
                        order.Payment.Amount,
                        order.Payment.PaymentStatus,
                        order.Payment.ReferenceNumber,
                        order.Payment.PaymentDate)))
            .FirstOrDefaultAsync(cancellationToken);

        if (order is null)
        {
            return NotFound();
        }

        return order;
    }
}
