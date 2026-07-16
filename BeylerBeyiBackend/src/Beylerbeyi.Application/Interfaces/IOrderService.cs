using System.Collections.Generic;
using System.Threading.Tasks;
using Beylerbeyi.Domain;
using Beylerbeyi.Application.Dtos;

namespace Beylerbeyi.Application.Interfaces;

public interface IOrderService
{
    Task<IEnumerable<OrderDto>> GetOrdersAsync(string? username, string? role);
    Task<Order> CreateOrderAsync(CreateOrderRequest request, string? username);
}