using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BeylerbeyiAPI.Models;
using System;
using System.IO;
using System.Linq;
using System.Threading.Tasks;

namespace BeylerbeyiAPI.Controllers;

[ApiController]
//[Authorize]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly AppDbContext _db;

    public ProductsController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetProducts()
    {

        return Ok(await _db.Products.Select(x => new ProductDto(x.Id, x.Name, x.Category, x.Price, x.Stock, x.Description, x.Unit, x.ImageUrl, x.ExtraId)).ToListAsync());
    }

    [HttpPost("upload")]
    public async Task<IActionResult> UploadProductImage([FromForm] IFormFile file)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest("Lütfen geçerli bir dosya yükleyin.");
        }

        var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
        if (!Directory.Exists(uploadsFolder))
        {
            Directory.CreateDirectory(uploadsFolder);
        }

        var fileName = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
        var filePath = Path.Combine(uploadsFolder, fileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        var imageUrl = $"/uploads/{fileName}";
        return Ok(new { imageUrl });
    }

    [HttpPost]
    public async Task<IActionResult> CreateProduct([FromBody] Product product)
    {
        if (product == null)
        {
            return BadRequest("Ürün verisi boş olamaz.");
        }

        var categoryName = product.Category?.Trim();
        if (!string.IsNullOrEmpty(categoryName))
        {
            var exists = await _db.Categories.AnyAsync(c => c.Name.ToLower() == categoryName.ToLower());
            if (!exists)
            {
                _db.Categories.Add(new Category { Name = categoryName });
            }
        }

        _db.Products.Add(product);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetProducts), new { id = product.Id }, product);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateProduct(int id, [FromBody] Product updatedProduct)
    {
        if (updatedProduct == null)
        {
            return BadRequest("Ürün verisi boş olamaz.");
        }

        var product = await _db.Products.FindAsync(id);
        if (product == null)
        {
            return NotFound("Ürün bulunamadı.");
        }

        product.Name = updatedProduct.Name;
        product.Category = updatedProduct.Category;
        product.Price = updatedProduct.Price;
        product.Stock = updatedProduct.Stock;
        product.Unit = updatedProduct.Unit;
        product.Description = updatedProduct.Description;
        product.ImageUrl = updatedProduct.ImageUrl;

        await _db.SaveChangesAsync();
        return Ok(product);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteProduct(int id)
    {
        var product = await _db.Products.FindAsync(id);
        if (product == null)
        {
            return NotFound("Ürün bulunamadı.");
        }

        _db.Products.Remove(product);
        await _db.SaveChangesAsync();

        return Ok(new { message = "Ürün silindi." });
    }
}

public record ProductDto(
    int Id,
    string Name,
    string Category,
    decimal Price,
    int Stock,
    string? Description,
    string? Unit,
    string? ImageUrl,
    int ExtraId);

