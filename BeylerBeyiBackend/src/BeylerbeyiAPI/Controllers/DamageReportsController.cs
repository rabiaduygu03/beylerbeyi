using Microsoft.AspNetCore.Mvc;
using Beylerbeyi.Application.Interfaces;
using Beylerbeyi.Application.Dtos;
using Microsoft.AspNetCore.Authorization;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace BeylerbeyiAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DamageReportsController : ControllerBase
{
    private readonly IDamageReportService _damageReportService;

    public DamageReportsController(IDamageReportService damageReportService)
    {
        _damageReportService = damageReportService;
    }

    [HttpGet]
    public async Task<IActionResult> GetReports()
    {
        try
        {
            var username = User.Identity?.Name;
            var role = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
            
            var reports = await _damageReportService.GetReportsAsync(username, role);
            return Ok(reports);
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(ex.Message);
        }
    }

    [HttpPost]
    public async Task<IActionResult> CreateReport([FromBody] CreateDamageReportRequest request)
    {
        try
        {
            var username = User.Identity?.Name;
            var report = await _damageReportService.CreateReportAsync(request, username);
            return CreatedAtAction(nameof(GetReports), new { id = report.Id }, new { message = "Hasar bildirimi başarıyla oluşturuldu.", reportId = report.ReportNumber });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPut("{id}/status")]
    public async Task<IActionResult> UpdateStatus(string id, [FromBody] UpdateStatusRequest request)
    {
        var role = User.Claims.FirstOrDefault(c => c.Type == "role")?.Value;
        if (role != "Admin")
        {
            return Forbid("Bu işlem için yetkiniz yok.");
        }

        try
        {
            var report = await _damageReportService.UpdateStatusAsync(id, request.Status);
            return Ok(new { message = "Hasar bildirim durumu güncellendi.", status = report.Status });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
        catch (System.Collections.Generic.KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }
}

public class UpdateStatusRequest
{
    public string Status { get; set; } = string.Empty;
}
