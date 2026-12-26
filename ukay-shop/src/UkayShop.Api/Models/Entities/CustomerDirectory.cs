using System;
using System.Collections.Generic;

namespace UkayShop.Api.Models.Entities;

public partial class CustomerDirectory
{
    public int UserId { get; set; }

    public string FullName { get; set; } = null!;

    public string Email { get; set; } = null!;

    public string ContactNumber { get; set; } = null!;

    public string? Address { get; set; }

    public DateTime DateRegistered { get; set; }
}
