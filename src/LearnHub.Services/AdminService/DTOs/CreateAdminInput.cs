using System.ComponentModel.DataAnnotations;

namespace LearnHub.Services.AdminService.DTOs;

public class CreateAdminInput
{
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;
}
