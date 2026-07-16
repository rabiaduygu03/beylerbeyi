using System.Threading.Tasks;

namespace Beylerbeyi.Application.Interfaces;

public interface ICartService
{
    Task<AddToCartResponse> AddToCartAsync(AddToCartRequest request);
}

public record AddToCartRequest(int ProductId, int Quantity);
public record AddToCartResponse(string Message, int ProductId, int Quantity);
