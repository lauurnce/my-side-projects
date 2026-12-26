namespace UkayShop.Api.Dtos;

public record ProductResponse(
    int Id,
    string Name,
    string? Brand,
    string Size,
    string Condition,
    decimal Price,
    int Stock,
    string? ImageUrl,
    string CategoryName);
