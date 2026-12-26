using System.ComponentModel.DataAnnotations.Schema;

namespace UkayShop.Api.Data;

public class CustomerOrderRow
{
    [Column("OrderID")]
    public int OrderId { get; set; }

    public DateTime OrderDate { get; set; }

    public string OrderStatus { get; set; } = null!;

    public decimal TotalItems { get; set; }

    public decimal TotalAmount { get; set; }
}
