namespace UkayShop.Api.Dtos;

public record OrderSummaryResponse(
    int Id,
    string CustomerName,
    DateTime OrderDate,
    string Status,
    int TotalItems,
    decimal TotalAmount);
