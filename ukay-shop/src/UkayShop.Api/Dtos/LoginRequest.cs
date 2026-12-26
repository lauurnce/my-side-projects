using System.ComponentModel.DataAnnotations;

namespace UkayShop.Api.Dtos;

public record LoginRequest(
    [Required] string Email,
    [Required] string Password);
