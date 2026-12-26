namespace UkayShop.Api.Dtos;

public record OrderDetailResponse(
    int Id,
    string CustomerName,
    DateTime OrderDate,
    string ShippingAddress,
    string Status,
    IReadOnlyList<OrderItemResponse> Items,
    PaymentResponse? Payment);

public record OrderItemResponse(int ProductId, string ProductName, int Quantity, decimal UnitPrice);

public record PaymentResponse(
    string Method,
    decimal Amount,
    string Status,
    string? ReferenceNumber,
    DateTime? PaymentDate);
