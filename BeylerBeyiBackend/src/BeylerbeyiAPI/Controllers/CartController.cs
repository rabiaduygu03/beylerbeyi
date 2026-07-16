using Microsoft.AspNetCore.Mvc;
using Beylerbeyi.Application.Interfaces;
using System.Threading.Tasks;

namespace BeylerbeyiAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CartController : ControllerBase
{
    private readonly ICartService _cartService;

    public CartController(ICartService cartService)
    {
        _cartService = cartService;
    }

    [HttpPost("Add")]
    public async Task<IActionResult> Add([FromBody] AddToCartRequest request)
    {
        var result = await _cartService.AddToCartAsync(request);
        return Ok(new { message = result.Message, productId = result.ProductId, quantity = result.Quantity });
    }
}
