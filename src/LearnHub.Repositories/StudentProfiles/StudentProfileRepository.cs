using LearnHub.Data.Context;
using LearnHub.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace LearnHub.Repositories.StudentProfiles;

public class StudentProfileRepository(LearnHubDbContext context)
    : IStudentProfileRepository,
        IScopedRepository
{
    public IQueryable<StudentProfile> GetAllAsync()
    {
        return context.StudentProfiles.AsNoTracking();
    }

    public async Task<StudentProfile?> GetByIdAsync(Guid id)
    {
        return await context.StudentProfiles.FirstOrDefaultAsync(s => s.UserId == id);
    }

    public async Task AddAsync(StudentProfile profile)
    {
        await context.StudentProfiles.AddAsync(profile);
        await context.SaveChangesAsync();
    }

    public Task<int> UpdateAsync(StudentProfile profile)
    {
        return context
            .StudentProfiles.Where(p => p.UserId == profile.UserId)
            .ExecuteUpdateAsync(setters =>
                setters
                    .SetProperty(p => p.GPA, profile.GPA)
                    .SetProperty(p => p.University, profile.University)
                    .SetProperty(p => p.Bio, profile.Bio)
                    .SetProperty(p => p.Major, profile.Major)
            );
    }

    public Task<int> DeleteAsync(StudentProfile profile)
    {
        return context
            .StudentProfiles.Where(p => p.UserId == profile.UserId && !p.IsDeleted)
            .ExecuteUpdateAsync(setters =>
                setters
                    .SetProperty(p => p.IsDeleted, true)
                    .SetProperty(p => p.DeletedAt, DateTime.UtcNow)
                    .SetProperty(p => p.DeletedBy, profile.DeletedBy)
            );
    }
}
