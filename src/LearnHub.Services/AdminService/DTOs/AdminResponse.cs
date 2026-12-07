using LearnHub.Data.Enums;

namespace LearnHub.Services.AdminService.DTOs;

public class AdminResponse
{
    public Guid Id { get; set; }
    public string UserName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public bool IsActive { get; set; }

    public DateTime CreatedAt { get; set; }
    public string? CreatedBy { get; set; }

    public DateTime? UpdatedAt { get; set; }
    public string? UpdatedBy { get; set; }

    public UserRole Role { get; set; }
    public string? SetPasswordUrl { get; set; }
}
