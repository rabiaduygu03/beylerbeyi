using System;
using System.ComponentModel.DataAnnotations.Schema;

namespace BeylerbeyiAPI.Models;

[Table("damage_reports")]
public class DamageReport
{
    [Column("id")]
    public int Id { get; set; }

    [Column("report_number")]
    public string ReportNumber { get; set; } = string.Empty;

    [Column("product_id")]
    public int ProductId { get; set; }

    [Column("quantity")]
    public int Quantity { get; set; }

    [Column("reason")]
    public string Reason { get; set; } = string.Empty;

    [Column("notes")]
    public string? Notes { get; set; }

    [Column("image_name")]
    public string? ImageName { get; set; }

    [Column("status")]
    public string Status { get; set; } = "Bekliyor";

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation property
    [ForeignKey("ProductId")]
    public virtual Product? Product { get; set; }
}
