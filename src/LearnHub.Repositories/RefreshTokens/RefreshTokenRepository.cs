using LearnHub.Data.Context;
using LearnHub.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace LearnHub.Repositories.RefreshTokens;

public class RefreshTokenRepository(LearnHubDbContext context)
    : IRefreshTokenRepository,
        IScopedRepository
{
    public async Task AddAsync(RefreshToken refreshToken)
    {
        await context.RefreshTokens.AddAsync(refreshToken);
        await context.SaveChangesAsync();
    }

    public async Task<RefreshToken?> GetByIdAsync(Guid id)
    {
        return await context.RefreshTokens.FirstOrDefaultAsync(r => r.Id == id);
    }

    public IQueryable<RefreshToken> GetAllAsync()
    {
        return context.RefreshTokens.AsNoTracking();
    }

    public Task<int> UpdateAsync(RefreshToken refreshToken)
    {
        return context
            .RefreshTokens.Where(t => t.Id == refreshToken.Id)
            .ExecuteUpdateAsync(setters =>
                setters
                    .SetProperty(t => t.TokenHash, refreshToken.TokenHash)
                    .SetProperty(t => t.ExpiresAt, refreshToken.ExpiresAt)
                    .SetProperty(t => t.RevokedAt, refreshToken.RevokedAt)
                    .SetProperty(t => t.UpdatedAt, refreshToken.UpdatedAt)
                    .SetProperty(t => t.UpdatedBy, refreshToken.UpdatedBy)
            );
    }
}
