using System;
using System.Collections.Generic;

namespace UkayShop.Api.Models.Entities;

public partial class OrderSummary
{
    public int OrderId { get; set; }

    public int UserId { get; set; }

    public string CustomerName { get; set; } = null!;

    public DateTime OrderDate { get; set; }

    public string OrderStatus { get; set; } = null!;

    public decimal? TotalItems { get; set; }

    public decimal? TotalAmount { get; set; }
}
