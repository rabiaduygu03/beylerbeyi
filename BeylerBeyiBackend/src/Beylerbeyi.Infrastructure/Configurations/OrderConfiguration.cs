using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Beylerbeyi.Domain;

namespace Beylerbeyi.Infrastructure.Configurations;

public class OrderConfiguration : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> builder)
    {
        builder.ToTable("orders");

        builder.Property(o => o.Id).HasColumnName("id");
        builder.Property(o => o.OrderNumber).HasColumnName("order_number");
        builder.Property(o => o.TotalAmount).HasColumnName("total_amount");
        builder.Property(o => o.OrderDate).HasColumnName("order_date");
        builder.Property(o => o.Status).HasColumnName("status");
        builder.Property(o => o.UserId).HasColumnName("user_id");

        // User relationship
        builder.HasOne(o => o.User)
            .WithMany()
            .HasForeignKey(o => o.UserId);
    }
}
