using System;

namespace Beylerbeyi.Application.Dtos;

public class DamageReportDto
{
    public string Id { get; set; } = string.Empty;
    public int DbId { get; set; }
    public DateTime Date { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public string? ImageName { get; set; }
}
