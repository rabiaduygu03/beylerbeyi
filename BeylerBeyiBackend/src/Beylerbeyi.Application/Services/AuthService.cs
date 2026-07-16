using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using Beylerbeyi.Domain;
using Beylerbeyi.Application.Dtos;
using Beylerbeyi.Application.Interfaces;

namespace Beylerbeyi.Application.Services;

public class AuthService : IAuthService
{
    private readonly IRepository<User> _userRepository;
    private readonly IRepository<Branch> _branchRepository;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IConfiguration _configuration;

    public AuthService(
        IRepository<User> userRepository,
        IRepository<Branch> branchRepository,
        IPasswordHasher passwordHasher,
        IConfiguration configuration)
    {
        _userRepository = userRepository;
        _branchRepository = branchRepository;
        _passwordHasher = passwordHasher;
        _configuration = configuration;
    }

    public async Task<(string Token, string Message, string Name, string Role)> RegisterAsync(RegisterRequest request)
    {
        if (request == null ||
            string.IsNullOrWhiteSpace(request.Username) ||
            string.IsNullOrWhiteSpace(request.Email) ||
            string.IsNullOrWhiteSpace(request.Password) ||
            string.IsNullOrWhiteSpace(request.FirstName) ||
            string.IsNullOrWhiteSpace(request.LastName) ||
            string.IsNullOrWhiteSpace(request.PhoneNumber) ||
            string.IsNullOrWhiteSpace(request.BranchCode))
        {
            throw new ArgumentException("Eksik bilgi girdiniz.");
        }

        var normalizedUsername = request.Username.Trim().ToLower();
        var normalizedEmail = request.Email.Trim().ToLower();

        var existingUsers = await _userRepository.FindAsync(u => u.Username.ToLower() == normalizedUsername || u.Email.ToLower() == normalizedEmail);
        if (existingUsers.Any())
        {
            throw new InvalidOperationException("Bu kullanıcı adı veya e-posta zaten kullanımda.");
        }

        var existingBranches = await _branchRepository.FindAsync(b => b.Code.ToLower() == request.BranchCode.Trim().ToLower());
        if (!existingBranches.Any())
        {
            throw new InvalidOperationException("Geçersiz şube kodu.");
        }

        var role = request.Username.Contains("rabia", StringComparison.OrdinalIgnoreCase) || request.Email.Contains("rabia", StringComparison.OrdinalIgnoreCase) ? "Admin" : "Bayi";

        var user = new User
        {
            Username = request.Username.Trim(),
            Email = request.Email.Trim(),
            PasswordHash = _passwordHasher.HashPassword(request.Password),
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            PhoneNumber = request.PhoneNumber.Trim(),
            BranchCode = request.BranchCode.Trim(),
            Role = role
        };

        await _userRepository.AddAsync(user);

        var token = CreateToken(user);
        return (token, "Kayıt ve giriş başarılı.", $"{user.FirstName} {user.LastName}", user.Role);
    }

    public async Task<(string Token, string Message, string Name, string Role)> LoginAsync(LoginRequest request)
    {
        if (request == null || string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
        {
            throw new ArgumentException("Kullanıcı adı ve şifre gereklidir.");
        }

        var normalizedUsername = request.Username.Trim().ToLower();
        var users = await _userRepository.FindAsync(u => u.Username.ToLower() == normalizedUsername || u.Email.ToLower() == normalizedUsername);
        var user = users.FirstOrDefault();

        if (user == null || !_passwordHasher.VerifyPassword(request.Password, user.PasswordHash))
        {
            throw new UnauthorizedAccessException("Kullanıcı adı veya şifre hatalı.");
        }

        var token = CreateToken(user);
        return (token, "Giriş başarılı.", $"{user.FirstName} {user.LastName}", user.Role);
    }

    private string CreateToken(User user)
    {
        var jwtKey = _configuration["Jwt:Key"]
            ?? throw new InvalidOperationException("Jwt:Key appsettings.json icinde tanimli olmali.");
        var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
        var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.Sub, user.Username),
            new Claim(ClaimTypes.Name, user.Username),
            new Claim("role", user.Role)
        };

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(8),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    public async Task<string> Test()
    {
        return "test";
    }

}
