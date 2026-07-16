using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Microsoft.OpenApi.Models;
using Swashbuckle.AspNetCore.SwaggerGen;

namespace BeylerbeyiAPI.Swagger;

public class FormFileOperationFilter : IOperationFilter
{
    public void Apply(OpenApiOperation operation, OperationFilterContext context)
    {
        var formFileParameters = context.ApiDescription.ParameterDescriptions
            .Where(p =>
                p.Source == BindingSource.FormFile ||
                p.ModelMetadata?.ModelType == typeof(IFormFile) ||
                p.ModelMetadata?.ModelType == typeof(IFormFileCollection))
            .ToList();

        if (formFileParameters.Count == 0)
        {
            return;
        }

        operation.RequestBody = new OpenApiRequestBody
        {
            Content =
            {
                ["multipart/form-data"] = new OpenApiMediaType
                {
                    Schema = new OpenApiSchema
                    {
                        Type = "object",
                        Properties = formFileParameters.ToDictionary(
                            p => p.Name,
                            _ => new OpenApiSchema { Type = "string", Format = "binary" }),
                        Required = new HashSet<string>(formFileParameters.Select(p => p.Name))
                    }
                }
            }
        };

        operation.Parameters = operation.Parameters
            .Where(p => p.In != ParameterLocation.Query)
            .ToList();
    }
}
