using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Beylerbeyi.Domain;

namespace Beylerbeyi.Infrastructure.Configurations;

public class DamageReportConfiguration : IEntityTypeConfiguration<DamageReport>
{
    public void Configure(EntityTypeBuilder<DamageReport> builder)
    {
        builder.ToTable("damage_reports");

        builder.Property(d => d.Id).HasColumnName("id");
        builder.Property(d => d.ReportNumber).HasColumnName("report_number");
        builder.Property(d => d.ProductId).HasColumnName("product_id");
        builder.Property(d => d.Quantity).HasColumnName("quantity");
        builder.Property(d => d.Reason).HasColumnName("reason");
        builder.Property(d => d.Notes).HasColumnName("notes");
        builder.Property(d => d.ImageName).HasColumnName("image_name");
        builder.Property(d => d.Status).HasColumnName("status");
        builder.Property(d => d.CreatedAt).HasColumnName("created_at");
        builder.Property(d => d.UserId).HasColumnName("user_id");

        // User relationship
        builder.HasOne(d => d.User)
            .WithMany()
            .HasForeignKey(d => d.UserId);

        // Product relationship
        builder.HasOne(d => d.Product)
            .WithMany()
            .HasForeignKey(d => d.ProductId);
    }
}
