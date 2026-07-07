using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BeylerbeyiAPI.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace BeylerbeyiAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DamageReportsController : ControllerBase
{
    private readonly AppDbContext _db;

    public DamageReportsController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetReports()
    {
        var reports = await _db.DamageReports
            .Include(r => r.Product)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();

        var result = reports.Select(r => new DamageReportDto
        {
            Id = r.ReportNumber,
            DbId = r.Id,
            Date = r.CreatedAt,
            ProductName = r.Product?.Name ?? "Bilinmeyen Ürün",
            Quantity = r.Quantity,
            Reason = r.Reason,
            Status = r.Status,
            Notes = r.Notes,
            ImageName = r.ImageName
        }).ToList();

        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> CreateReport([FromBody] CreateDamageReportRequest request)
    {
        if (request == null || request.ProductId <= 0 || request.Quantity <= 0)
        {
            return BadRequest("Geçersiz hasar bildirimi verisi.");
        }

        string reportNumber = $"REP-{new Random().Next(10000, 99999)}";

        var report = new DamageReport
        {
            ReportNumber = reportNumber,
            ProductId = request.ProductId,
            Quantity = request.Quantity,
            Reason = request.Reason,
            Notes = request.Notes,
            ImageName = request.ImageName,
            Status = "Bekliyor",
            CreatedAt = DateTime.UtcNow
        };

        _db.DamageReports.Add(report);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetReports), new { id = report.Id }, new { message = "Hasar bildirimi başarıyla oluşturuldu.", reportId = reportNumber });
    }

    [HttpPut("{id}/status")]
    public async Task<IActionResult> UpdateStatus(string id, [FromBody] UpdateStatusRequest request)
    {
        if (request == null || string.IsNullOrEmpty(request.Status))
        {
            return BadRequest("Geçersiz durum verisi.");
        }

        var report = await _db.DamageReports.FirstOrDefaultAsync(r => r.ReportNumber == id);
        if (report == null)
        {
            return NotFound("Hasar bildirimi bulunamadı.");
        }

        report.Status = request.Status;
        await _db.SaveChangesAsync();

        return Ok(new { message = "Hasar bildirim durumu güncellendi.", status = report.Status });
    }
}

public class CreateDamageReportRequest
{
    public int ProductId { get; set; }
    public int Quantity { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public string? ImageName { get; set; }
}

public class UpdateStatusRequest
{
    public string Status { get; set; } = string.Empty;
}

public class DamageReportDto
{
    public string Id { get; set; } = string.Empty;
    public int DbId { get; set; }
    public DateTime Date { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public string? ImageName { get; set; }
}
