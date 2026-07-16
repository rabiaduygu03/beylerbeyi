using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Beylerbeyi.Domain;

namespace Beylerbeyi.Infrastructure.Configurations;

public class ProductConfiguration : IEntityTypeConfiguration<Product>
{
    public void Configure(EntityTypeBuilder<Product> builder)
    {
        builder.ToTable("products");

        builder.Property(p => p.Id).HasColumnName("id");
        builder.Property(p => p.Name).HasColumnName("name");
        builder.Property(p => p.Category).HasColumnName("category");
        builder.Property(p => p.ExtraId).HasColumnName("extra_id");
        builder.Property(p => p.Price).HasColumnName("price");
        builder.Property(p => p.Stock).HasColumnName("stock");
        builder.Property(p => p.Description).HasColumnName("description");
        builder.Property(p => p.Unit).HasColumnName("unit");
        builder.Property(p => p.ImageUrl).HasColumnName("imageurl");
    }
}
