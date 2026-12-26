using System.ComponentModel.DataAnnotations;

namespace UkayShop.Api.Dtos;

public record RegisterRequest(
    [Required, StringLength(100)] string FullName,
    [Required, EmailAddress, StringLength(100)] string Email,
    [Required, StringLength(100, MinimumLength = 8)] string Password,
    [Required, RegularExpression(@"^\+?\d{7,14}$", ErrorMessage = "The ContactNumber field must be 7 to 14 digits.")] string ContactNumber,
    [Required, StringLength(255)] string Address);
