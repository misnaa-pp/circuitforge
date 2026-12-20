
using CircuitForge.IdentityService.Entities;

namespace CircuitForge.IdentityService.Interfaces
{
    public interface ITokenService
    {
        (string Token, DateTime ExpiresAt) GenerateAccessToken(
            ApplicationUser user);
    }
}