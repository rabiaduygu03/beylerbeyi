using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;

namespace BeylerbeyiAPI.Models;

[Table("orders")]
public class Order
{
    [Column("id")]
    public int Id { get; set; }

    [Column("order_number")]
    public string OrderNumber { get; set; } = string.Empty;

    [Column("total_amount")]
    public decimal TotalAmount { get; set; }

    [Column("order_date")]
    public DateTime OrderDate { get; set; } = DateTime.UtcNow;

    [Column("status")]
    public string Status { get; set; } = "Bekliyor";

    // Navigation property (One-to-Many with OrderItem)
    public virtual ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
}
