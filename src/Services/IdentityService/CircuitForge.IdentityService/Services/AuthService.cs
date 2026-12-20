
using CircuitForge.IdentityService.Data;
using CircuitForge.IdentityService.DTOs;
using CircuitForge.IdentityService.Entities;
using CircuitForge.IdentityService.Interfaces;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace CircuitForge.IdentityService.Services
{
    public class AuthService : IAuthService
    {
        private readonly CircuitForgeIdentityDbContext _context;
        private readonly PasswordHasher<ApplicationUser> _passwordHasher;
        private readonly ITokenService _tokenService;
        private readonly RefreshTokenService _refreshTokenService;

        public AuthService(
            CircuitForgeIdentityDbContext context,
            PasswordHasher<ApplicationUser> passwordHasher,
            ITokenService tokenService,
            RefreshTokenService refreshTokenService)
        {
            _context = context;
            _passwordHasher = passwordHasher;
            _tokenService = tokenService;
            _refreshTokenService = refreshTokenService;
        }

        public async Task<RegisterResponse> RegisterAsync(
            RegisterRequest request)
        {
            string normalizedEmail = request.Email.Trim().ToLowerInvariant();

            bool emailExists = await _context.Users
                .AnyAsync(u => u.Email == normalizedEmail);

            if (emailExists)
            {
                throw new InvalidOperationException(
                    "An account with this email already exists.");
            }

            var user = new ApplicationUser
            {
                FullName = request.FullName.Trim(),
                Email = normalizedEmail,
                Role = "Employee",
                IsActive = true
            };

            user.PasswordHash = _passwordHasher.HashPassword(
                user,
                request.Password);

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return new RegisterResponse
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                Role = user.Role,
                Message = "Registration successful."
            };
        }


        public async Task<LoginResponse> LoginAsync(LoginRequest request)
        {
            string normalizedEmail = request.Email.Trim().ToLowerInvariant();

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == normalizedEmail);

            if (user == null)
            {
                throw new UnauthorizedAccessException(
                    "Invalid email or password.");
            }

            if (!user.IsActive)
            {
                throw new UnauthorizedAccessException(
                    "Your account is inactive.");
            }

            var verificationResult = _passwordHasher.VerifyHashedPassword(
                user,
                user.PasswordHash,
                request.Password);

            if (verificationResult == PasswordVerificationResult.Failed)
            {
                throw new UnauthorizedAccessException(
                    "Invalid email or password.");
            }

            
            var accessTokenResult = _tokenService.GenerateAccessToken(user);

            string refreshToken = _refreshTokenService.GenerateRefreshToken();

            DateTime refreshTokenExpiry = DateTime.UtcNow.AddDays(7);

            var refreshTokenEntity = new RefreshToken
            {
                TokenHash = _refreshTokenService.HashRefreshToken(refreshToken),
                UserId = user.Id,
                CreatedAt = DateTime.UtcNow,
                ExpiresAt = refreshTokenExpiry,
                IsRevoked = false
            };

            _context.RefreshTokens.Add(refreshTokenEntity);

            await _context.SaveChangesAsync();

            return new LoginResponse
            {
                UserId = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                Role = user.Role,

                AccessToken = accessTokenResult.Token,
                AccessTokenExpiresAt = accessTokenResult.ExpiresAt,

                RefreshToken = refreshToken,
                RefreshTokenExpiresAt = refreshTokenExpiry
            };
        }


        public async Task<RefreshTokenResponse> RefreshTokenAsync(
            RefreshTokenRequest request)
        {
            string tokenHash = _refreshTokenService.HashRefreshToken(
                request.RefreshToken);

            var storedToken = await _context.RefreshTokens
                .Include(rt => rt.User)
                .FirstOrDefaultAsync(rt => rt.TokenHash == tokenHash);

            if (storedToken == null ||
                storedToken.IsRevoked ||
                storedToken.ExpiresAt <= DateTime.UtcNow ||
                !storedToken.User.IsActive)
            {
                throw new UnauthorizedAccessException(
                    "Invalid or expired refresh token.");
            }

            var accessTokenResult = _tokenService.GenerateAccessToken(
                storedToken.User);

            string newRefreshToken =
                _refreshTokenService.GenerateRefreshToken();

            DateTime refreshTokenExpiry = DateTime.UtcNow.AddDays(7);

            storedToken.IsRevoked = true;

            var newRefreshTokenEntity = new RefreshToken
            {
                TokenHash = _refreshTokenService.HashRefreshToken(
                    newRefreshToken),

                UserId = storedToken.UserId,

                CreatedAt = DateTime.UtcNow,

                ExpiresAt = refreshTokenExpiry,

                IsRevoked = false
            };

            _context.RefreshTokens.Add(newRefreshTokenEntity);

            await _context.SaveChangesAsync();

            return new RefreshTokenResponse
            {
                AccessToken = accessTokenResult.Token,
                AccessTokenExpiresAt = accessTokenResult.ExpiresAt,
                RefreshToken = newRefreshToken,
                RefreshTokenExpiresAt = refreshTokenExpiry
            };
        }


        public async Task LogoutAsync(LogoutRequest request)
        {
            string tokenHash = _refreshTokenService.HashRefreshToken(
                request.RefreshToken);

            var storedToken = await _context.RefreshTokens
                .FirstOrDefaultAsync(rt => rt.TokenHash == tokenHash);

            if (storedToken == null || storedToken.IsRevoked)
            {
                throw new UnauthorizedAccessException(
                    "Invalid or already revoked refresh token.");
            }

            storedToken.IsRevoked = true;

            await _context.SaveChangesAsync();
        }



    }
}
