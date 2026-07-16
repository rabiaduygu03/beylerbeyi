using System;

namespace Beylerbeyi.Domain;

public class DamageReport
{
    public int Id { get; set; }
    public string ReportNumber { get; set; } = string.Empty;
    public int ProductId { get; set; }
    public int Quantity { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public string? ImageName { get; set; }
    public string Status { get; set; } = "Bekliyor";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public int? UserId { get; set; }

    public virtual User? User { get; set; }
    public virtual Product? Product { get; set; }
}
