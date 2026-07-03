using Microsoft.EntityFrameworkCore;
using BeylerbeyiAPI.Models; // Product modelini görebilmesi için

namespace BeylerbeyiAPI;

public class AppDbContext : DbContext

{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    // PostgreSQL'deki "products" tablosunu bu DbSet üzerinden yöneteceğiz
    public DbSet<Product> Products { get; set; }
}