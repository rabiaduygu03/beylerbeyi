using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Beylerbeyi.Domain;

namespace Beylerbeyi.Infrastructure.Configurations;

public class BranchConfiguration : IEntityTypeConfiguration<Branch>
{
    public void Configure(EntityTypeBuilder<Branch> builder)
    {
        builder.HasKey(b => b.Id);

        builder.Property(b => b.Code)
            .HasMaxLength(10)
            .IsRequired();

        // Branch Code unique index
        builder.HasIndex(b => b.Code)
            .IsUnique();
    }
}
