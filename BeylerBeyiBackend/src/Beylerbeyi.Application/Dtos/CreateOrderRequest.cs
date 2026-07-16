namespace Beylerbeyi.Application.Dtos;

public class CreateOrderRequest
{
    public decimal TotalAmount { get; set; }
    public List<CreateOrderItemRequest> Items { get; set; } = new();
}
