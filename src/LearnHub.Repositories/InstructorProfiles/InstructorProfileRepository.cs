using LearnHub.Data.Context;
using LearnHub.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace LearnHub.Repositories.InstructorProfiles;

public class InstructorProfileRepository(LearnHubDbContext context)
    : IInstructorProfileRepository,
        IScopedRepository
{
    public IQueryable<InstructorProfile> GetAllAsync()
    {
        return context.InstructorProfiles.AsNoTracking();
    }

    public async Task<InstructorProfile?> GetByIdAsync(Guid id)
    {
        return await context.InstructorProfiles.FirstOrDefaultAsync(p => p.UserId == id);
    }

    public async Task AddAsync(InstructorProfile profile)
    {
        await context.InstructorProfiles.AddAsync(profile);
        await context.SaveChangesAsync();
    }

    public Task<int> UpdateAsync(InstructorProfile profile)
    {
        return context
            .InstructorProfiles.Where(p => p.UserId == profile.UserId)
            .ExecuteUpdateAsync(setters =>
                setters
                    .SetProperty(p => p.VerificationStatus, profile.VerificationStatus)
                    .SetProperty(p => p.ReviewedBy, profile.ReviewedBy)
                    .SetProperty(p => p.ReviewedAt, profile.ReviewedAt)
                    .SetProperty(p => p.RejectionReason, profile.RejectionReason)
                    .SetProperty(p => p.UpdatedAt, profile.UpdatedAt)
                    .SetProperty(p => p.UpdatedBy, profile.UpdatedBy)
            );
    }

    public Task<int> DeleteAsync(InstructorProfile profile)
    {
        return context
            .InstructorProfiles.Where(p => p.UserId == profile.UserId && !p.IsDeleted)
            .ExecuteUpdateAsync(setters =>
                setters
                    .SetProperty(p => p.IsDeleted, true)
                    .SetProperty(p => p.DeletedAt, DateTime.UtcNow)
                    .SetProperty(p => p.DeletedBy, profile.DeletedBy)
            );
    }
}
