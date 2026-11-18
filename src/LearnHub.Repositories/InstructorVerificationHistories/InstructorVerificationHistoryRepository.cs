using LearnHub.Data.Context;
using LearnHub.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace LearnHub.Repositories.InstructorVerificationHistories;

public class InstructorVerificationHistoryRepository(LearnHubDbContext context)
    : IInstructorVerificationHistoryRepository,
        IScopedRepository
{
    public async Task AddAsync(InstructorVerificationHistory history)
    {
        await context.InstructorVerificationHistories.AddAsync(history);
        await context.SaveChangesAsync();
    }

    public IQueryable<InstructorVerificationHistory> GetAllAsync()
    {
        return context.InstructorVerificationHistories.AsNoTracking();
    }
}
