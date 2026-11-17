using LearnHub.Data.Entities;
using LearnHub.Data.Enums;
using LearnHub.Services.InstructorService.DTOs;

namespace LearnHub.Services.InstructorService;

public interface IInstructorsService
{
    Task<List<InstructorResponse>> GetAllAsync();
    Task<InstructorResponse> GetInstructorByIdAsync(Guid userId);
    Task<User> UpdateRoleAsync(Guid adminId, Guid userId, UserRole newRole);
    Task UpdateStatusAsync(Guid adminId, Guid userId, UpdateInstructorStatusInput dto);
    Task<InstructorResponse> SetActiveAsync(Guid userId, bool isActive);
    Task<List<InstructorVerificationHistoryResponse>> GetVerificationHistoryAsync(
        Guid instructorId
    );
    Task EnsureCanLoginAsync(Guid userId);
}
