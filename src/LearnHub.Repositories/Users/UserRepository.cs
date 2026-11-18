using LearnHub.Data.Context;
using LearnHub.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace LearnHub.Repositories.Users;

public class UserRepository(LearnHubDbContext context) : IUserRepository, IScopedRepository
{
    public IQueryable<User> GetAllAsync()
    {
        return context.Users.AsNoTracking();
    }

    public async Task<User?> GetByIdAsync(Guid id)
    {
        return await context.Users.FirstOrDefaultAsync(u => u.Id == id);
    }

    public async Task AddAsync(User user)
    {
        await context.Users.AddAsync(user);
        await context.SaveChangesAsync();
    }

    public Task<int> UpdateAsync(User user)
    {
        return context
            .Users.Where(u => u.Id == user.Id)
            .ExecuteUpdateAsync(setters =>
                setters
                    .SetProperty(u => u.UserName, user.UserName)
                    .SetProperty(u => u.NormalizedUserName, user.NormalizedUserName)
                    .SetProperty(u => u.Email, user.Email)
                    .SetProperty(u => u.NormalizedEmail, user.NormalizedEmail)
                    .SetProperty(u => u.PhoneNumber, user.PhoneNumber)
                    .SetProperty(u => u.EmailConfirmed, user.EmailConfirmed)
                    .SetProperty(u => u.PhoneNumberConfirmed, user.PhoneNumberConfirmed)
                    .SetProperty(u => u.TwoFactorEnabled, user.TwoFactorEnabled)
                    .SetProperty(u => u.LockoutEnabled, user.LockoutEnabled)
                    .SetProperty(u => u.LockoutEnd, user.LockoutEnd)
                    .SetProperty(u => u.AccessFailedCount, user.AccessFailedCount)
                    .SetProperty(u => u.Role, user.Role)
                    .SetProperty(u => u.IsActive, user.IsActive)
                    .SetProperty(u => u.TokenVersion, user.TokenVersion)
                    .SetProperty(u => u.UpdatedAt, user.UpdatedAt)
                    .SetProperty(u => u.UpdatedBy, user.UpdatedBy)
            );
    }
}
