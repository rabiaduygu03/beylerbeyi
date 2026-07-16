using Beylerbeyi.Domain;
using Beylerbeyi.Application.Interfaces;
using System.Collections.Generic;
using System.Threading.Tasks;
using System.Linq;

namespace Beylerbeyi.Application.Services;

public class ProductService : IProductService
{
    private readonly IRepository<Product> _productRepository;
    private readonly IRepository<Category> _categoryRepository;

    public ProductService(IRepository<Product> productRepository, IRepository<Category> categoryRepository)
    {
        _productRepository = productRepository;
        _categoryRepository = categoryRepository;
    }

    public async Task<IEnumerable<Product>> GetAllProductsAsync()
    {
        return await _productRepository.GetAllAsync();
    }

    public async Task<Product?> GetProductByIdAsync(int id)
    {
        return await _productRepository.GetByIdAsync(id);
    }

    public async Task<Product> CreateProductAsync(Product product)
    {
        var categoryName = product.Category?.Trim();
        if (!string.IsNullOrEmpty(categoryName))
        {
            var exists = await _categoryRepository.FindAsync(c => c.Name.ToLower() == categoryName.ToLower());
            if (!exists.Any())
            {
                await _categoryRepository.AddAsync(new Category { Name = categoryName });
            }
        }

        await _productRepository.AddAsync(product);
        return product;
    }

    public async Task UpdateProductAsync(int id, Product product)
    {
        var existing = await _productRepository.GetByIdAsync(id);
        if (existing == null) throw new System.Exception("Product not found");

        existing.Name = product.Name;
        existing.Category = product.Category;
        existing.Price = product.Price;
        existing.Stock = product.Stock;
        existing.Unit = product.Unit;
        existing.Description = product.Description;
        existing.ImageUrl = product.ImageUrl;
        
        await _productRepository.UpdateAsync(existing);
    }

    public async Task DeleteProductAsync(int id)
    {
        var existing = await _productRepository.GetByIdAsync(id);
        if (existing != null)
        {
            await _productRepository.DeleteAsync(id);
        }
    }
}
