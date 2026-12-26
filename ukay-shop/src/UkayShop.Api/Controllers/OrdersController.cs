using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using UkayShop.Api.Data;
using UkayShop.Api.Dtos;
using UkayShop.Api.Services;

namespace UkayShop.Api.Controllers;

[ApiController]
[Route("api/orders")]
public class OrdersController(UkayShopDbContext dbContext, CheckoutService checkoutService) : ControllerBase
{
    private const string PaymentConfirmedAlert = "Payment Confirmed";

    private static readonly Dictionary<string, string[]> AllowedCurrentStatuses = new()
    {
        ["Shipped"] = ["Confirmed"],
        ["Delivered"] = ["Shipped"],
        ["Cancelled"] = ["Pending", "Confirmed"]
    };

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

    [Authorize(Roles = Roles.Customer)]
    [HttpPost]
    public async Task<IActionResult> Checkout(CheckoutRequest request, CancellationToken cancellationToken)
    {
        if (request.Items.DistinctBy(item => item.ProductId).Count() != request.Items.Count)
        {
            ModelState.AddModelError(nameof(CheckoutRequest.Items), "Each product can appear only once.");
            return ValidationProblem(ModelState);
        }

        var result = await checkoutService.PlaceOrderAsync(CurrentUserId, request, cancellationToken);

        if (result.Outcome == CheckoutOutcome.ProductNotFound)
        {
            ModelState.AddModelError(nameof(CheckoutRequest.Items), result.Message!);
            return ValidationProblem(ModelState);
        }

        if (result.Outcome == CheckoutOutcome.InsufficientStock)
        {
            return Problem(statusCode: StatusCodes.Status409Conflict, detail: result.Message);
        }

        var order = await GetById(result.OrderId, cancellationToken);

        return CreatedAtAction(nameof(GetById), new { id = result.OrderId }, order.Value);
    }

    [Authorize(Roles = Roles.Customer)]
    [HttpGet("mine")]
    public async Task<ActionResult<IReadOnlyList<CustomerOrderResponse>>> GetMine(CancellationToken cancellationToken)
    {
        var userId = CurrentUserId;
        var rows = await dbContext.Database
            .SqlQuery<CustomerOrderRow>($"CALL GetOrdersByCustomer({userId})")
            .ToListAsync(cancellationToken);

        return rows
            .Select(row => new CustomerOrderResponse(
                row.OrderId,
                row.OrderDate,
                row.OrderStatus,
                (int)row.TotalItems,
                row.TotalAmount))
            .ToList();
    }

    [Authorize(Roles = Roles.Admin)]
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<OrderSummaryResponse>>> GetAll(
        [FromQuery] string? status,
        CancellationToken cancellationToken)
    {
        var orders = dbContext.OrderSummaries.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(status))
        {
            orders = orders.Where(order => order.OrderStatus == status.Trim());
        }

        return await orders
            .OrderByDescending(order => order.OrderDate)
            .Select(order => new OrderSummaryResponse(
                order.OrderId,
                order.CustomerName,
                order.OrderDate,
                order.OrderStatus,
                (int)(order.TotalItems ?? 0),
                order.TotalAmount ?? 0))
            .ToListAsync(cancellationToken);
    }

    [Authorize(Roles = Roles.Admin)]
    [HttpPost("{id:int}/confirm-payment")]
    public async Task<IActionResult> ConfirmPayment(
        int id,
        ConfirmPaymentRequest request,
        CancellationToken cancellationToken)
    {
        if (!await dbContext.Orders.AnyAsync(order => order.OrderId == id, cancellationToken))
        {
            return NotFound();
        }

        var referenceNumber = request.ReferenceNumber.Trim();
        var rows = await dbContext.Database
            .SqlQuery<PaymentAlertRow>($"CALL ConfirmPayment({id}, {referenceNumber})")
            .ToListAsync(cancellationToken);
        var alert = rows.Single().Alert;

        if (alert != PaymentConfirmedAlert)
        {
            return Problem(statusCode: StatusCodes.Status409Conflict, detail: alert);
        }

        return NoContent();
    }

    [Authorize(Roles = Roles.Admin)]
    [HttpPatch("{id:int}/status")]
    public async Task<IActionResult> UpdateStatus(
        int id,
        UpdateOrderStatusRequest request,
        CancellationToken cancellationToken)
    {
        var order = await dbContext.Orders.FindAsync([id], cancellationToken);

        if (order is null)
        {
            return NotFound();
        }

        var isAllowedMove = AllowedCurrentStatuses.TryGetValue(request.Status, out var currentStatuses)
            && currentStatuses.Contains(order.OrderStatus);

        if (!isAllowedMove)
        {
            return Problem(
                statusCode: StatusCodes.Status409Conflict,
                detail: $"An order that is {order.OrderStatus} cannot be moved to {request.Status}.");
        }

        order.OrderStatus = request.Status;
        await dbContext.SaveChangesAsync(cancellationToken);

        return NoContent();
    }
}
