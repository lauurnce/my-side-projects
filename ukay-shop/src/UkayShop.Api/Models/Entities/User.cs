using System;
using System.Collections.Generic;

namespace UkayShop.Api.Models.Entities;

public partial class User
{
    public int UserId { get; set; }

    public string FullName { get; set; } = null!;

    public string Email { get; set; } = null!;

    public string PasswordHash { get; set; } = null!;

    public string ContactNumber { get; set; } = null!;

    public string? Address { get; set; }

    public string UserRole { get; set; } = null!;

    public DateTime DateRegistered { get; set; }

    public virtual ICollection<Order> Orders { get; set; } = new List<Order>();
}
