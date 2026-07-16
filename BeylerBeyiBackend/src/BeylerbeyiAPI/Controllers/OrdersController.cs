using Microsoft.AspNetCore.Mvc;
using Beylerbeyi.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using System;
using System.Linq;
using System.Threading.Tasks;
using Beylerbeyi.Application.Dtos;

namespace BeylerbeyiAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OrdersController : ControllerBase
{
    private readonly IOrderService _orderService;

    public OrdersController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    [HttpGet]
    public async Task<IActionResult> GetOrders()
    {
        try
        {
            var username = User.Identity?.Name;
            var role = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
            
            var result = await _orderService.GetOrdersAsync(username, role);
            return Ok(result);
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(ex.Message);
        }
    }

    [HttpPost]
    public async Task<IActionResult> CreateOrder([FromBody] CreateOrderRequest request)
    {
        try
        {
            var username = User.Identity?.Name;
            var order = await _orderService.CreateOrderAsync(request, username);
            return CreatedAtAction(nameof(GetOrders), new { id = order.Id }, new { message = "Sipariş başarıyla oluşturuldu.", orderId = order.OrderNumber });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
    }
}
