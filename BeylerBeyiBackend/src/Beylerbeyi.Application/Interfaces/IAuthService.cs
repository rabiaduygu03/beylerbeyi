using Beylerbeyi.Domain;
using Beylerbeyi.Application.Dtos;

namespace Beylerbeyi.Application.Interfaces;

public interface IAuthService
{
    Task<(string Token, string Message, string Name, string Role)> RegisterAsync(RegisterRequest request);
    Task<(string Token, string Message, string Name, string Role)> LoginAsync(LoginRequest request);
    Task<string> Test();

}
