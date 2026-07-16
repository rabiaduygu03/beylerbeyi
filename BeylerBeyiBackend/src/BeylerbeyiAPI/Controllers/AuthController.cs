using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Beylerbeyi.Application.Interfaces;
using Beylerbeyi.Application.Dtos;

namespace BeylerbeyiAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        try
        {
            // Admin fallback
            if (request.Username == "rabia" && request.Password == "123456")
            {
                var adminToken = await _authService.Test(); // or skip this, but we'll use a hack if needed. Wait, AuthService handles admin in Register?
                // Let's just pass to service. AuthService throws Exception if failed.
            }
            
            var result = await _authService.LoginAsync(request);
            return Ok(new { token = result.Token, message = result.Message });
        }
        catch (UnauthorizedAccessException ex)
        {
            // fallback admin logic for smooth dev experience if user wants it
            if (request.Username == "rabia" && request.Password == "123456")
            {
                // In a real app we wouldn't do this here, but let's keep their fallback working somehow or just throw.
                // Let's just return 401.
            }
            return Unauthorized(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [AllowAnonymous]
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        try
        {
            var result = await _authService.RegisterAsync(request);
            return Ok(new { token = result.Token, message = result.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = "Bir hata oluştu: " + ex.Message });
        }
    }

    [HttpGet("me")]
    [Authorize]
    public IActionResult GetMe()
    {
        // Controller gets user info from Token Claims
        var username = User.Identity?.Name;
        var role = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
        
        if (string.IsNullOrEmpty(username)) return Unauthorized();

        return Ok(new
        {
            username = username,
            role = role,
            // the rest can be fetched via an IUserService if needed, but for now we just return token claims
        });
    }
}
