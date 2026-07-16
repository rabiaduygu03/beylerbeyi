using Beylerbeyi.Domain;
using Beylerbeyi.Application.Interfaces;
using Beylerbeyi.Application.Dtos;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Beylerbeyi.Application.Services;

public class DamageReportService : IDamageReportService
{
    private readonly IRepository<DamageReport> _reportRepository;
    private readonly IRepository<User> _userRepository;
    private readonly IRepository<Product> _productRepository;

    public DamageReportService(
        IRepository<DamageReport> reportRepository, 
        IRepository<User> userRepository,
        IRepository<Product> productRepository)
    {
        _reportRepository = reportRepository;
        _userRepository = userRepository;
        _productRepository = productRepository;
    }

    public async Task<IEnumerable<DamageReportDto>> GetReportsAsync(string? username, string? role)
    {
        User? user = null;
        if (!string.IsNullOrEmpty(username))
        {
            var users = await _userRepository.FindAsync(u => u.Username == username);
            user = users.FirstOrDefault();
        }

        var allReports = (await _reportRepository.GetAllAsync()).ToList();
        var allProducts = (await _productRepository.GetAllAsync()).ToList();

        var filtered = allReports.AsEnumerable();

        if (role != "Admin" && user != null)
        {
            filtered = filtered.Where(r => r.UserId == user.Id);
        }

        var result = filtered.OrderByDescending(r => r.CreatedAt).Select(r => 
        {
            var product = allProducts.FirstOrDefault(p => p.Id == r.ProductId);
            
            return new DamageReportDto
            {
                Id = r.ReportNumber,
                DbId = r.Id,
                Date = r.CreatedAt,
                ProductName = product?.Name ?? "Bilinmeyen Ürün",
                Quantity = r.Quantity,
                Reason = r.Reason,
                Status = r.Status,
                Notes = r.Notes,
                ImageName = r.ImageName
            };
        }).ToList();

        return result;
    }

    public async Task<DamageReport> CreateReportAsync(CreateDamageReportRequest request, string? username)
    {
        if (request == null || request.ProductId <= 0 || request.Quantity <= 0)
            throw new ArgumentException("Geçersiz hasar bildirimi verisi.");

        User? user = null;
        if (!string.IsNullOrEmpty(username))
        {
            var users = await _userRepository.FindAsync(u => u.Username == username);
            user = users.FirstOrDefault();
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
            CreatedAt = DateTime.UtcNow,
            UserId = user?.Id
        };

        await _reportRepository.AddAsync(report);
        return report;
    }

    public async Task<DamageReport> UpdateStatusAsync(string reportNumber, string status)
    {
        if (string.IsNullOrEmpty(status)) throw new ArgumentException("Geçersiz durum verisi.");

        var reports = await _reportRepository.FindAsync(r => r.ReportNumber == reportNumber);
        var report = reports.FirstOrDefault();
        
        if (report == null) throw new KeyNotFoundException("Hasar bildirimi bulunamadı.");

        report.Status = status;
        await _reportRepository.UpdateAsync(report);

        return report;
    }
}
