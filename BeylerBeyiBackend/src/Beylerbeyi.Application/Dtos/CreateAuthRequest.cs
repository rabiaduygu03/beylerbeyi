namespace Beylerbeyi.Application.Dtos;

public record LoginRequest(string Username, string Password);
public record RegisterRequest(string Username, string Email, string Password, string FirstName, string LastName, string PhoneNumber, string BranchCode);
