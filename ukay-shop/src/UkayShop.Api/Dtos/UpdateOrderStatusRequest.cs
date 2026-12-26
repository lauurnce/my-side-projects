using System.ComponentModel.DataAnnotations;

namespace UkayShop.Api.Dtos;

public record UpdateOrderStatusRequest(
    [Required, AllowedValues("Pending", "Confirmed", "Shipped", "Delivered", "Cancelled", ErrorMessage = "The Status field must be Pending, Confirmed, Shipped, Delivered, or Cancelled.")] string Status);
