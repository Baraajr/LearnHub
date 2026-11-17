using System.Security.Claims;
using LearnHub.Data.Interfaces;
using Microsoft.AspNetCore.Http;

namespace LearnHub.Services.UserService;

public class CurrentUserService(IHttpContextAccessor accessor) : ICurrentUserService, IScopedService
{
    public string? UserId => accessor.HttpContext?.User?.FindFirstValue(ClaimTypes.NameIdentifier);
}
