using FluentValidation;
using Beylerbeyi.Application.Dtos;

namespace Beylerbeyi.Application.Validators;

public class CreateDamageReportRequestValidator : AbstractValidator<CreateDamageReportRequest>
{
    public CreateDamageReportRequestValidator()
    {
        RuleFor(x => x.ProductId)
            .GreaterThan(0).WithMessage("Geçersiz ürün ID.");

        RuleFor(x => x.Quantity)
            .GreaterThan(0).WithMessage("Miktar 0'dan büyük olmalıdır.");

        RuleFor(x => x.Reason)
            .NotEmpty().WithMessage("Hasar nedeni boş geçilemez.")
            .MaximumLength(500).WithMessage("Hasar nedeni en fazla 500 karakter olabilir.");
    }
}
