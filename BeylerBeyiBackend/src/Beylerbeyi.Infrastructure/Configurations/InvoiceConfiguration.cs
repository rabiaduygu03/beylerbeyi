using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Beylerbeyi.Domain;

namespace Beylerbeyi.Infrastructure.Configurations;

public class InvoiceConfiguration : IEntityTypeConfiguration<Invoice>
{
    public void Configure(EntityTypeBuilder<Invoice> builder)
    {
        builder.ToTable("invoices");

        builder.Property(i => i.Id).HasColumnName("id");
        builder.Property(i => i.InvoiceOwner).HasColumnName("invoice_owner");
        builder.Property(i => i.InvoiceNo).HasColumnName("invoice_no");
        builder.Property(i => i.InvoiceDate).HasColumnName("invoice_date");
        builder.Property(i => i.TotalAmount).HasColumnName("total_amount");
        builder.Property(i => i.PaymentMethod).HasColumnName("payment_method");
        builder.Property(i => i.OrderId).HasColumnName("order_id");

        // Order relationship
        builder.HasOne(i => i.Order)
            .WithMany()
            .HasForeignKey(i => i.OrderId);
    }
}
