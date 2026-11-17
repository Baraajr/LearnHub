using LearnHub.Data.Entities;
using LearnHub.Services.StudentService.DTOs;

namespace LearnHub.Services.StudentService;

public interface IStudentsService
{
    Task<List<StudentResponse>> GetAllAsync();
    Task<StudentResponse> GetStudentByIdAsync(Guid userId);
    Task<User> UpdateRoleAsync(Guid adminId, Guid userId, ChangeRoleInput dto);
    Task<User> SetActiveStatus(Guid userId, bool isActive);
    Task EnsureCanLoginAsync(Guid userId);
}
