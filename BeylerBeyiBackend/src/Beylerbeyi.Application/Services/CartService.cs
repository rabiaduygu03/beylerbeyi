using Beylerbeyi.Application.Interfaces;
using System.Threading.Tasks;

namespace Beylerbeyi.Application.Services;

public class CartService : ICartService
{
    public Task<AddToCartResponse> AddToCartAsync(AddToCartRequest request)
    {
        // Business logic for cart could go here (e.g. checking stock, saving to Redis/DB).
        // For now, it just returns a success message.
        return Task.FromResult(new AddToCartResponse("Ürün sepete başarıyla eklendi.", request.ProductId, request.Quantity));
    }
}
