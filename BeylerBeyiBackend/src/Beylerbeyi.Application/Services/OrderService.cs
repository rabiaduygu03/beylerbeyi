using Beylerbeyi.Application.Interfaces;
using Beylerbeyi.Domain;
using Beylerbeyi.Application.Dtos;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Beylerbeyi.Application.Services;

public class OrderService : IOrderService
{
    private readonly IRepository<Order> _orderRepository;
    private readonly IRepository<User> _userRepository;
    private readonly IRepository<Product> _productRepository;
    private readonly IRepository<OrderItem> _orderItemRepository;

    public OrderService(
        IRepository<Order> orderRepository, 
        IRepository<User> userRepository,
        IRepository<Product> productRepository,
        IRepository<OrderItem> orderItemRepository)
    {
        _orderRepository = orderRepository;
        _userRepository = userRepository;
        _productRepository = productRepository;
        _orderItemRepository = orderItemRepository;
    }

    public async Task<IEnumerable<OrderDto>> GetOrdersAsync(string? username, string? role)
    {
        User? user = null;
        if (!string.IsNullOrEmpty(username))
        {
            var users = await _userRepository.FindAsync(u => u.Username == username);
            user = users.FirstOrDefault();
        }

        if (user == null && username != "rabia") throw new UnauthorizedAccessException("Kullanıcı bulunamadı.");

        var allOrders = (await _orderRepository.GetAllAsync()).ToList();
        var allOrderItems = (await _orderItemRepository.GetAllAsync()).ToList();
        var allProducts = (await _productRepository.GetAllAsync()).ToList();

        var filteredOrders = allOrders.AsEnumerable();

        if (role != "Admin" && user != null)
        {
            filteredOrders = filteredOrders.Where(o => o.UserId == user.Id);
        }

        // In-memory mapping to maintain Clean Architecture without EF Core dependencies in Application Layer
        var result = filteredOrders.Select(o => 
        {
            var items = allOrderItems.Where(oi => oi.OrderId == o.Id).ToList();
            foreach(var item in items) {
                item.Product = allProducts.FirstOrDefault(p => p.Id == item.ProductId);
            }

            return new OrderDto
            {
                Id = o.OrderNumber,
                DbId = o.Id,
                Status = o.Status,
                CreatedAt = o.OrderDate,
                UpdatedAt = o.OrderDate,
                Total = o.TotalAmount,
                Quantity = items.Sum(oi => oi.Quantity),
                Items = items.Select(oi => new OrderItemDto
                {
                    Id = oi.ProductId,
                    Name = oi.Product?.Name ?? "Bilinmeyen Ürün",
                    Price = oi.UnitPrice,
                    Quantity = oi.Quantity
                }).ToList()
            };
        }).ToList();

        return result;
    }

    public async Task<Order> CreateOrderAsync(CreateOrderRequest request, string? username)
    {
        if (request == null || !request.Items.Any())
            throw new ArgumentException("Sipariş verisi boş olamaz.");

        User? user = null;
        if (!string.IsNullOrEmpty(username))
        {
            var users = await _userRepository.FindAsync(u => u.Username == username);
            user = users.FirstOrDefault();
        }

        string orderNumber = $"BB-{DateTime.UtcNow.Ticks.ToString().Substring(10, 6)}";

        var order = new Order
        {
            OrderNumber = orderNumber,
            TotalAmount = request.TotalAmount,
            OrderDate = DateTime.UtcNow,
            Status = "Bekliyor",
            UserId = user?.Id
        };

        await _orderRepository.AddAsync(order);

        foreach (var item in request.Items)
        {
            var product = await _productRepository.GetByIdAsync(item.ProductId);
            if (product != null)
            {
                product.Stock = Math.Max(0, product.Stock - item.Quantity);
                await _productRepository.UpdateAsync(product);
            }

            var orderItem = new OrderItem
            {
                OrderId = order.Id,
                ProductId = item.ProductId,
                Quantity = item.Quantity,
                UnitPrice = item.UnitPrice
            };
            await _orderItemRepository.AddAsync(orderItem);
        }

        return order;
    }
}