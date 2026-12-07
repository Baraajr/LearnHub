using System.Security.Cryptography;
using System.Text;
using LearnHub.Data.Entities;
using LearnHub.Data.Enums;
using LearnHub.Repositories.UnitOfWorkRepo;
using LearnHub.Repositories.Users;
using LearnHub.Services.AdminService.DTOs;
using LearnHub.Services.Exceptions;
using LearnHub.Services.Options;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace LearnHub.Services.AdminService;

public class AdminService(
    IUserRepository userRepository,
    UserManager<User> userManager,
    IOptions<FrontendOptions> frontendOptions
) : IAdminService, IScopedService
{
    private readonly string _frontendBaseUrl = frontendOptions.Value.BaseUrl.TrimEnd('/');

    public async Task<IReadOnlyList<AdminResponse>> GetAllAsync()
    {
        var admins = await userRepository
            .GetAllAsync()
            .Where(u => u.Role == UserRole.ADMIN)
            .ToListAsync();

        return admins.Select(user => MapToDto(user)).ToList();
    }

    public async Task<AdminResponse> GetByIdAsync(Guid id)
    {
        return MapToDto(await GetAdminOrThrow(id));
    }

    public async Task<AdminResponse> CreateAsync(CreateAdminInput dto)
    {
        var email = dto.Email.Trim().ToLowerInvariant();

        if (await userManager.FindByEmailAsync(email) is not null)
            throw new ConflictException("Email already exists.");

        var admin = new User
        {
            UserName = $"{email.Split('@')[0]}-admin",
            Email = email,
            Role = UserRole.ADMIN,
            IsActive = true,
        };

        var temporaryPassword = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32));

        var result = await userManager.CreateAsync(admin, temporaryPassword);

        if (!result.Succeeded)
        {
            var duplicate = result.Errors.Any(e =>
                e.Code is "DuplicateEmail" or "DuplicateUserName"
            );

            var errors = string.Join("; ", result.Errors.Select(e => e.Description));

            if (duplicate)
                throw new ConflictException(errors);

            throw new BadRequestException(errors);
        }

        try
        {
            var token = await userManager.GeneratePasswordResetTokenAsync(admin);

            var encodedToken = WebEncoders.Base64UrlEncode(Encoding.UTF8.GetBytes(token));

            var setPasswordUrl = QueryHelpers.AddQueryString(
                $"{_frontendBaseUrl}/set-password",
                new Dictionary<string, string?> { ["email"] = email, ["token"] = encodedToken }
            );

            return MapToDto(admin, setPasswordUrl);
        }
        catch
        {
            await userManager.DeleteAsync(admin);
            throw;
        }
    }

    public async Task DeactivateAsync(Guid id)
    {
        var admin = await GetAdminOrThrow(id);

        if (!admin.IsActive)
            return;

        var activeAdmins = await userRepository
            .GetAllAsync()
            .CountAsync(u => u.Role == UserRole.ADMIN && u.IsActive);

        if (activeAdmins <= 1)
            throw new ConflictException("Cannot deactivate the last active administrator.");

        admin.IsActive = false;

        await userRepository.UpdateAsync(admin);
    }

    public async Task ActivateAsync(Guid id)
    {
        var admin = await GetAdminOrThrow(id);

        if (admin.IsActive)
            return;

        admin.IsActive = true;

        await userRepository.UpdateAsync(admin);
    }

    private async Task<User> GetAdminOrThrow(Guid id)
    {
        var user = await userRepository.GetByIdAsync(id);

        if (user is null || user.Role != UserRole.ADMIN)
            throw new NotFoundException("Administrator not found.");

        return user;
    }

    private static AdminResponse MapToDto(User user, string? setPasswordUrl = null)
    {
        return new AdminResponse
        {
            Id = user.Id,
            UserName = user.UserName ?? throw new InvalidOperationException("UserName is missing."),
            Email = user.Email ?? throw new InvalidOperationException("Email is missing."),
            IsActive = user.IsActive,
            Role = user.Role,
            CreatedAt = user.CreatedAt,
            CreatedBy = user.CreatedBy,
            UpdatedAt = user.UpdatedAt,
            UpdatedBy = user.UpdatedBy,
            SetPasswordUrl = setPasswordUrl,
        };
    }
}
