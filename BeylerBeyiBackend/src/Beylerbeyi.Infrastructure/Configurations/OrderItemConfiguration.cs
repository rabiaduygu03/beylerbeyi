using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Beylerbeyi.Domain;

namespace Beylerbeyi.Infrastructure.Configurations;

public class OrderItemConfiguration : IEntityTypeConfiguration<OrderItem>
{
    public void Configure(EntityTypeBuilder<OrderItem> builder)
    {
        builder.ToTable("order_items");

        builder.Property(oi => oi.Id).HasColumnName("id");
        builder.Property(oi => oi.OrderId).HasColumnName("order_id");
        builder.Property(oi => oi.ProductId).HasColumnName("product_id");
        builder.Property(oi => oi.Quantity).HasColumnName("quantity");
        builder.Property(oi => oi.UnitPrice).HasColumnName("unit_price");

        // Order <-> OrderItem Bire-Çok (One-to-Many) İlişkisi
        builder.HasOne(oi => oi.Order)
            .WithMany(o => o.OrderItems)
            .HasForeignKey(oi => oi.OrderId)
            .OnDelete(DeleteBehavior.Cascade);

        // Product relationship
        builder.HasOne(oi => oi.Product)
            .WithMany()
            .HasForeignKey(oi => oi.ProductId);
    }
}
