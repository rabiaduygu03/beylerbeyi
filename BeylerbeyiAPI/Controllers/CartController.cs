using Microsoft.AspNetCore.Mvc;

namespace BeylerbeyiAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CartController : ControllerBase
{
    [HttpPost("Add")]
    public IActionResult Add([FromBody] AddToCartRequest request)
    {
        return Ok(new { message = "Ürün sepete başarıyla eklendi.", productId = request.ProductId, quantity = request.Quantity });
    }
}

public record AddToCartRequest(int ProductId, int Quantity);
