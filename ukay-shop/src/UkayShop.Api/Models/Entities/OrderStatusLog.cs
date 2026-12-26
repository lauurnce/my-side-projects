using System;
using System.Collections.Generic;

namespace UkayShop.Api.Models.Entities;

public partial class OrderStatusLog
{
    public int LogId { get; set; }

    public int OrderId { get; set; }

    public string? OldStatus { get; set; }

    public string? NewStatus { get; set; }

    public DateTime? ChangeDate { get; set; }

    public virtual Order Order { get; set; } = null!;
}
