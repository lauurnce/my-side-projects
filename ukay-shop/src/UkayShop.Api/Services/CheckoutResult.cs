namespace UkayShop.Api.Services;

public enum CheckoutOutcome
{
    Placed,
    ProductNotFound,
    InsufficientStock
}

public record CheckoutResult(CheckoutOutcome Outcome, int OrderId = 0, string? Message = null);
