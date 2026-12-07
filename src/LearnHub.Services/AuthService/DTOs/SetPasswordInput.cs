using System.ComponentModel.DataAnnotations;

namespace LearnHub.Services.AuthService.DTOs;

public class SetPasswordInput
{
    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string Token { get; set; } = string.Empty;

    [Required, MinLength(8)]
    public string NewPassword { get; set; } = string.Empty;
}
