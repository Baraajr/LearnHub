using LearnHub.Data.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LearnHub.Data.Configurations;

public class StudentProfileConfiguration : IEntityTypeConfiguration<StudentProfile>
{
    public void Configure(EntityTypeBuilder<StudentProfile> builder)
    {
        builder.HasKey(sp => sp.UserId);

        builder.Property(sp => sp.CreatedAt).IsRequired();
        builder.Property(sp => sp.UpdatedAt).IsRequired(false);

        builder.Property(sp => sp.IsDeleted).HasDefaultValue(false);
        builder.Property(sp => sp.DeletedAt).IsRequired(false);
        builder.Property(sp => sp.DeletedBy).IsRequired(false);

        builder
            .HasOne(sp => sp.User)
            .WithOne(u => u.StudentProfile)
            .HasForeignKey<StudentProfile>(sp => sp.UserId)
            .OnDelete(DeleteBehavior.Cascade);
        builder.Property(sp => sp.University).HasMaxLength(150).IsRequired(false);

        builder.Property(sp => sp.Major).HasMaxLength(150).IsRequired(false);

        builder.Property(sp => sp.Bio).HasMaxLength(500).IsRequired(false);

        builder.Property(sp => sp.GPA).HasPrecision(3, 2).IsRequired(false);

        builder.ToTable(t =>
            t.HasCheckConstraint(
                "CK_StudentProfiles_GPA",
                "[GPA] IS NULL OR ([GPA] >= 0 AND [GPA] <= 4)"
            )
        );
    }
}
