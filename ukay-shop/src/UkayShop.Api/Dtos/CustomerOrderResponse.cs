namespace UkayShop.Api.Dtos;

public record CustomerOrderResponse(
    int Id,
    DateTime OrderDate,
    string Status,
    int TotalItems,
    decimal TotalAmount);
