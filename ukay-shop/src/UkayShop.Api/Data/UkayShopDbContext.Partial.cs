using Microsoft.EntityFrameworkCore;
using UkayShop.Api.Models.Entities;

namespace UkayShop.Api.Data;

public partial class UkayShopDbContext
{
    partial void OnModelCreatingPartial(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Product>()
            .Property(product => product.StockQuantity)
            .ValueGeneratedNever();
        modelBuilder.Entity<CustomerDirectory>().ToView("Customer_Directory");
        modelBuilder.Entity<OrderSummary>().ToView("Order_Summary");
    }
}
