using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using FluentValidation;
using System.Linq;
using System.Threading.Tasks;

namespace BeylerbeyiAPI.Filters;

public class ValidationFilter : IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        foreach (var argument in context.ActionArguments.Values)
        {
            if (argument == null) continue;

            var validatorType = typeof(IValidator<>).MakeGenericType(argument.GetType());
            var validator = context.HttpContext.RequestServices.GetService(validatorType) as IValidator;

            if (validator != null)
            {
                var validationContext = new ValidationContext<object>(argument);
                var validationResult = await validator.ValidateAsync(validationContext);

                if (!validationResult.IsValid)
                {
                    var errors = validationResult.Errors
                        .Select(e => new { Field = e.PropertyName, Error = e.ErrorMessage })
                        .ToList();

                    context.Result = new BadRequestObjectResult(new
                    {
                        Message = "Giriş verilerinde doğrulama hatası oluştu.",
                        Errors = errors
                    });
                    return;
                }
            }
        }

        await next();
    }
}
