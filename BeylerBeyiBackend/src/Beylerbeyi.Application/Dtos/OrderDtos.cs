using System;
using System.Collections.Generic;

namespace Beylerbeyi.Application.Dtos;

public class OrderDto
{
    public string Id { get; set; } = string.Empty;
    public int DbId { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public decimal Total { get; set; }
    public int Quantity { get; set; }
    public List<OrderItemDto> Items { get; set; } = new();
}

public class OrderItemDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Quantity { get; set; }
}
