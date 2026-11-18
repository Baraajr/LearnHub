using LearnHub.Data.Entities;
using LearnHub.Services.AdminService.DTOs;

namespace LearnHub.Services.AdminService;

public interface IAdminService
{
    Task<IReadOnlyList<AdminResponse>> GetAllAsync();

    Task<AdminResponse> GetByIdAsync(Guid id);

    Task<AdminResponse> CreateAsync(CreateAdminInput dto);

    Task DeactivateAsync(Guid id);
    Task ActivateAsync(Guid id);
}
