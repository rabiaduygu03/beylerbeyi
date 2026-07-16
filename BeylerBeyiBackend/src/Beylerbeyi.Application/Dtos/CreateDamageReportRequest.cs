namespace Beylerbeyi.Application.Dtos;

public class CreateDamageReportRequest
{
    public int ProductId { get; set; }
    public int Quantity { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public string? ImageName { get; set; }
}
