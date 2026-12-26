using System.ComponentModel.DataAnnotations;

namespace UkayShop.Api.Dtos;

public record CheckoutRequest(
    [Required, StringLength(255)] string ShippingAddress,
    [Required, AllowedValues("GCash", "Cash on Delivery", ErrorMessage = "The PaymentMethod field must be GCash or Cash on Delivery.")] string PaymentMethod,
    [Required, MinLength(1)] IReadOnlyList<CheckoutItemRequest> Items);

public record CheckoutItemRequest(
    [Range(1, int.MaxValue)] int ProductId,
    [Range(1, int.MaxValue)] int Quantity);
