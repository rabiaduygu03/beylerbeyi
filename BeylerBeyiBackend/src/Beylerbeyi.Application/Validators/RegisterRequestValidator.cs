using FluentValidation;
using Beylerbeyi.Application.Dtos;

namespace Beylerbeyi.Application.Validators;

public class RegisterRequestValidator : AbstractValidator<RegisterRequest>
{
    public RegisterRequestValidator()
    {
        RuleFor(x => x.Username)
            .NotEmpty().WithMessage("Kullanıcı adı boş geçilemez.")
            .MinimumLength(3).WithMessage("Kullanıcı adı en az 3 karakter olmalıdır.");

        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("E-posta adresi boş geçilemez.")
            .EmailAddress().WithMessage("Geçersiz e-posta adresi.");

        RuleFor(x => x.Password)
            .NotEmpty().WithMessage("Şifre boş geçilemez.")
            .MinimumLength(6).WithMessage("Şifre en az 6 karakter olmalıdır.");

        RuleFor(x => x.FirstName)
            .NotEmpty().WithMessage("Ad alanı boş geçilemez.");

        RuleFor(x => x.LastName)
            .NotEmpty().WithMessage("Soyad alanı boş geçilemez.");

        RuleFor(x => x.PhoneNumber)
            .NotEmpty().WithMessage("Telefon numarası boş geçilemez.");

        RuleFor(x => x.BranchCode)
            .NotEmpty().WithMessage("Şube kodu boş geçilemez.");
    }
}
