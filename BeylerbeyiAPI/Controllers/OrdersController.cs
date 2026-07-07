using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BeylerbeyiAPI.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace BeylerbeyiAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly AppDbContext _db;

    public OrdersController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetOrders()
    {
        var orders = await _db.Orders
            .Include(o => o.OrderItems)
            .ThenInclude(oi => oi.Product)
            .OrderByDescending(o => o.OrderDate)
            .ToListAsync();

        var result = orders.Select(o => new OrderDto
        {
            Id = o.OrderNumber,
            DbId = o.Id,
            Status = o.Status,
            CreatedAt = o.OrderDate,
            UpdatedAt = o.OrderDate,
            Total = o.TotalAmount,
            Quantity = o.OrderItems.Sum(oi => oi.Quantity),
            Items = o.OrderItems.Select(oi => new OrderItemDto
            {
                Id = oi.ProductId,
                Name = oi.Product?.Name ?? "Bilinmeyen Ürün",
                Price = oi.UnitPrice,
                Quantity = oi.Quantity
            }).ToList()
        }).ToList();

        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> CreateOrder([FromBody] CreateOrderRequest request)
    {
        if (request == null || !request.Items.Any())
        {
            return BadRequest("Sipariş verisi boş olamaz.");
        }

        // Benzersiz Sipariş Numarası Üretimi
        string orderNumber = $"BB-{DateTime.UtcNow.Ticks.ToString().Substring(10, 6)}";

        var order = new Order
        {
            OrderNumber = orderNumber,
            TotalAmount = request.TotalAmount,
            OrderDate = DateTime.UtcNow,
            Status = "Onaylandı"
        };

        _db.Orders.Add(order);
        await _db.SaveChangesAsync();

        foreach (var item in request.Items)
        {
            // İlgili ürünün stoğunu düşüyoruz
            var product = await _db.Products.FindAsync(item.ProductId);
            if (product != null)
            {
                product.Stock = Math.Max(0, product.Stock - item.Quantity);
            }

            var orderItem = new OrderItem
            {
                OrderId = order.Id,
                ProductId = item.ProductId,
                Quantity = item.Quantity,
                UnitPrice = item.UnitPrice
            };
            _db.OrderItems.Add(orderItem);
        }

        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetOrders), new { id = order.Id }, new { message = "Sipariş başarıyla oluşturuldu.", orderId = orderNumber });
    }
}

public class CreateOrderRequest
{
    public decimal TotalAmount { get; set; }
    public List<CreateOrderItemRequest> Items { get; set; } = new();
}

public class CreateOrderItemRequest
{
    public int ProductId { get; set; }
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
}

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
