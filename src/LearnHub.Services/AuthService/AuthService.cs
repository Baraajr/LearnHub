using System.Text;
using LearnHub.Data.Entities;
using LearnHub.Data.Enums;
using LearnHub.Repositories.InstructorProfiles;
using LearnHub.Repositories.StudentProfiles;
using LearnHub.Repositories.UnitOfWorkRepo;
using LearnHub.Repositories.Users;
using LearnHub.Services.AuthService.DTOs;
using LearnHub.Services.Exceptions;
using LearnHub.Services.InstructorService;
using LearnHub.Services.Options;
using LearnHub.Services.StudentService;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.Extensions.Options;

namespace LearnHub.Services.AuthService;

public class AuthService(
    ITokenService tokenService,
    IUserRepository userRepository,
    IStudentsService studentsService,
    IInstructorsService instructorsService,
    IStudentProfileRepository studentRepository,
    IInstructorProfileRepository instructorRepository,
    IUnitOfWork unitOfWork,
    IOptions<JwtOptions> jwtOptions,
    UserManager<User> userManager
) : IAuthService, IScopedService
{
    private readonly JwtOptions _jwtOptions = jwtOptions.Value;

    public async Task<AuthResponse> RegisterAsync(RegisterInput request)
    {
        if (request.Role is not (UserRole.STUDENT or UserRole.INSTRUCTOR))
            throw new BadRequestException("Only student or instructor registration is allowed.");

        var email = request.Email.Trim().ToLowerInvariant();

        if (await userManager.FindByEmailAsync(email) is not null)
            throw new ConflictException("Email already exists.");

        return await unitOfWork.ExecuteInTransactionAsync(async () =>
        {
            var user = new User
            {
                UserName = request.UserName.Trim(),
                Email = email,
                Role = request.Role,
            };

            var result = await userManager.CreateAsync(user, request.Password);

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

            if (request.Role == UserRole.STUDENT)
            {
                await studentRepository.AddAsync(new StudentProfile { UserId = user.Id });

                return await GenerateAuthResponseAsync(user);
            }

            await instructorRepository.AddAsync(
                new InstructorProfile
                {
                    UserId = user.Id,
                    VerificationStatus = InstructorVerificationStatus.PENDING,
                }
            );

            return new AuthResponse { AccessToken = null!, RefreshToken = null! };
        });
    }

    public async Task<AuthResponse> LoginAsync(LoginInput request)
    {
        var email = request.Email.Trim().ToLowerInvariant();

        var user = await userManager.FindByEmailAsync(email);

        if (
            user is null
            || !user.IsActive
            || !await userManager.CheckPasswordAsync(user, request.Password)
        )
        {
            throw new UnauthorizedException("Invalid email or password.");
        }

        await EnsureUserCanAuthenticateAsync(user);

        return await unitOfWork.ExecuteInTransactionAsync(() => GenerateAuthResponseAsync(user));
    }

    public async Task<AuthResponse> RefreshAsync(string refreshToken)
    {
        var hash = tokenService.HashRefreshToken(refreshToken);
        var storedToken = await tokenService.GetRefreshTokenAsync(hash);

        if (
            storedToken is null
            || storedToken.RevokedAt is not null
            || storedToken.ExpiresAt <= DateTime.UtcNow
        )
        {
            throw new UnauthorizedException("Invalid or expired refresh token.");
        }

        var user = await userRepository.GetByIdAsync(storedToken.UserId);

        if (user is null || !user.IsActive)
            throw new UnauthorizedException("Invalid or expired refresh token.");

        try
        {
            await EnsureUserCanAuthenticateAsync(user);
        }
        catch (ForbiddenException)
        {
            // Revoke the refresh token if the user's eligibility has been revoked.
            await tokenService.TryRevokeRefreshTokenAsync(storedToken.Id);
            throw;
        }

        return await unitOfWork.ExecuteInTransactionAsync(async () =>
        {
            var revoked = await tokenService.TryRevokeRefreshTokenAsync(storedToken.Id);

            if (!revoked)
                throw new UnauthorizedException("Invalid or expired refresh token.");

            return await GenerateAuthResponseAsync(user);
        });
    }

    public async Task<bool> LogoutAsync(string refreshToken)
    {
        var hash = tokenService.HashRefreshToken(refreshToken);
        var storedToken = await tokenService.GetRefreshTokenAsync(hash);

        if (storedToken is null || storedToken.RevokedAt is not null)
            return false;

        var revoked = await tokenService.TryRevokeRefreshTokenAsync(storedToken.Id);

        if (!revoked)
            return false;

        return true;
    }

    public async Task LogoutAllAsync(Guid userId)
    {
        await unitOfWork.ExecuteInTransactionAsync(async () =>
        {
            var user = await userRepository.GetByIdAsync(userId);

            if (user is null)
                throw new NotFoundException("User not found.");

            user.TokenVersion++;

            await tokenService.RevokeAllRefreshTokensAsync(userId);
            await userRepository.UpdateAsync(user);
            return true;
        });
    }

    private async Task EnsureUserCanAuthenticateAsync(User user)
    {
        switch (user.Role)
        {
            case UserRole.STUDENT:
                await studentsService.EnsureCanLoginAsync(user.Id);
                break;

            case UserRole.INSTRUCTOR:
                await instructorsService.EnsureCanLoginAsync(user.Id);
                break;
        }
    }

    private async Task<AuthResponse> GenerateAuthResponseAsync(User user)
    {
        var refreshToken = tokenService.GenerateRefreshToken();

        await tokenService.CreateRefreshTokenAsync(
            new RefreshToken
            {
                UserId = user.Id,
                TokenHash = tokenService.HashRefreshToken(refreshToken),
                ExpiresAt = DateTime.UtcNow.AddDays(_jwtOptions.RefreshTokenLifetimeDays),
            }
        );

        return new AuthResponse
        {
            AccessToken = tokenService.GenerateAccessToken(user),
            RefreshToken = refreshToken,
        };
    }

    public async Task SetPasswordAsync(SetPasswordInput request)
    {
        var email = request.Email.Trim().ToLowerInvariant();

        var user = await userManager.FindByEmailAsync(email);

        if (user is null || !user.IsActive)
            throw new BadRequestException("Invalid or expired password setup link.");

        string decodedToken;

        try
        {
            decodedToken = Encoding.UTF8.GetString(WebEncoders.Base64UrlDecode(request.Token));
        }
        catch (FormatException)
        {
            throw new BadRequestException("Invalid or expired password setup link.");
        }

        await unitOfWork.ExecuteInTransactionAsync(async () =>
        {
            var result = await userManager.ResetPasswordAsync(
                user,
                decodedToken,
                request.NewPassword
            );

            if (!result.Succeeded)
            {
                var errors = string.Join("; ", result.Errors.Select(e => e.Description));
                throw new BadRequestException(errors);
            }

            // Invalidate existing sessions.
            user.TokenVersion++;

            await tokenService.RevokeAllRefreshTokensAsync(user.Id);
            await userRepository.UpdateAsync(user);

            return true;
        });
    }
}
