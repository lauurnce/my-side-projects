using Microsoft.EntityFrameworkCore;
using MySqlConnector;
using UkayShop.Api.Data;
using UkayShop.Api.Dtos;
using UkayShop.Api.Models.Entities;

namespace UkayShop.Api.Services;

public class CheckoutService(UkayShopDbContext dbContext)
{
    private const string TriggerErrorSqlState = "45000";
    private const string PendingStatus = "Pending";

    public async Task<CheckoutResult> PlaceOrderAsync(
        int userId,
        CheckoutRequest request,
        CancellationToken cancellationToken)
    {
        await using var transaction = await dbContext.Database.BeginTransactionAsync(cancellationToken);

        var products = await LockProductsAsync(request.Items, cancellationToken);

        foreach (var item in request.Items)
        {
            if (!products.TryGetValue(item.ProductId, out var product))
            {
                return new CheckoutResult(
                    CheckoutOutcome.ProductNotFound,
                    Message: $"Product {item.ProductId} does not exist.");
            }

            if (item.Quantity > product.StockQuantity)
            {
                return new CheckoutResult(
                    CheckoutOutcome.InsufficientStock,
                    Message: $"Not enough stock for {product.ProductName}: {product.StockQuantity} left, {item.Quantity} requested.");
            }
        }

        var order = new Order
        {
            UserId = userId,
            ShippingAddress = request.ShippingAddress.Trim(),
            OrderStatus = PendingStatus,
            OrderItems = request.Items
                .Select(item => new OrderItem
                {
                    ProductId = item.ProductId,
                    Quantity = item.Quantity,
                    UnitPrice = products[item.ProductId].Price
                })
                .ToList()
        };

        try
        {
            dbContext.Orders.Add(order);
            await dbContext.SaveChangesAsync(cancellationToken);

            foreach (var item in order.OrderItems)
            {
                products[item.ProductId].StockQuantity -= item.Quantity;
            }

            dbContext.Payments.Add(new Payment
            {
                OrderId = order.OrderId,
                PaymentMethod = request.PaymentMethod,
                Amount = order.OrderItems.Sum(item => item.Quantity * item.UnitPrice),
                PaymentStatus = PendingStatus
            });
            await dbContext.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception)
            when (exception.InnerException is MySqlException { SqlState: TriggerErrorSqlState } triggerError)
        {
            return new CheckoutResult(CheckoutOutcome.InsufficientStock, Message: triggerError.Message);
        }

        await transaction.CommitAsync(cancellationToken);

        return new CheckoutResult(CheckoutOutcome.Placed, order.OrderId);
    }

    private async Task<Dictionary<int, Product>> LockProductsAsync(
        IReadOnlyList<CheckoutItemRequest> items,
        CancellationToken cancellationToken)
    {
        var products = new Dictionary<int, Product>();

        foreach (var productId in items.Select(item => item.ProductId).Order())
        {
            var lockedRows = await dbContext.Products
                .FromSql($"SELECT * FROM Products WHERE ProductID = {productId} FOR UPDATE")
                .ToListAsync(cancellationToken);

            if (lockedRows.Count == 1)
            {
                products[productId] = lockedRows[0];
            }
        }

        return products;
    }
}
