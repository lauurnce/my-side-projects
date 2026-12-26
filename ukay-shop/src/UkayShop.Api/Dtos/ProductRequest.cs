using System.ComponentModel.DataAnnotations;

namespace UkayShop.Api.Dtos;

public record ProductRequest(
    [Range(1, int.MaxValue)] int CategoryId,
    [Required, StringLength(100)] string Name,
    [StringLength(50)] string? Brand,
    [Required, StringLength(10)] string Size,
    [Required, AllowedValues("Like New", "Good", "Fair", ErrorMessage = "The Condition field must be Like New, Good, or Fair.")] string Condition,
    [Range(typeof(decimal), "0.01", "99999999.99")] decimal Price,
    [Range(0, int.MaxValue)] int Stock,
    [StringLength(255)] string? ImageUrl);
