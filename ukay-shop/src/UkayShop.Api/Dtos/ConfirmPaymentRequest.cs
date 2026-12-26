using System.ComponentModel.DataAnnotations;

namespace UkayShop.Api.Dtos;

public record ConfirmPaymentRequest([Required, StringLength(30)] string ReferenceNumber);
