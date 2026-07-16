using Beylerbeyi.Domain;
using Beylerbeyi.Application.Dtos;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Beylerbeyi.Application.Interfaces;

public interface IDamageReportService
{
    Task<IEnumerable<DamageReportDto>> GetReportsAsync(string? username, string? role);
    Task<DamageReport> CreateReportAsync(CreateDamageReportRequest request, string? username);
    Task<DamageReport> UpdateStatusAsync(string reportNumber, string status);
}
