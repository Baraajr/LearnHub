using LearnHub.Services.AuthService.DTOs;

namespace LearnHub.Services.AuthService;

public interface IAuthService
{
    Task<AuthResponse> RegisterAsync(RegisterInput request);
    Task<AuthResponse> LoginAsync(LoginInput request);
    Task<AuthResponse> RefreshAsync(string refreshToken);
    Task<bool> LogoutAsync(string refreshToken);
    Task LogoutAllAsync(Guid userId);
    Task SetPasswordAsync(SetPasswordInput request);
}
