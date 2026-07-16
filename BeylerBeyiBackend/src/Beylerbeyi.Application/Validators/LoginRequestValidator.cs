using FluentValidation;
using Beylerbeyi.Application.Dtos;

namespace Beylerbeyi.Application.Validators;

public class LoginRequestValidator : AbstractValidator<LoginRequest>
{
    public LoginRequestValidator()
    {
        RuleFor(x => x.Username)
            .NotEmpty().WithMessage("Kullanıcı adı boş geçilemez.");

        RuleFor(x => x.Password)
            .NotEmpty().WithMessage("Şifre boş geçilemez.");
    }
}
