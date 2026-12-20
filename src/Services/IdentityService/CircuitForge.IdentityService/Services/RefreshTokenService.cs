
using System.Security.Cryptography;
using System.Text;

namespace CircuitForge.IdentityService.Services
{
    public class RefreshTokenService
    {
        public string GenerateRefreshToken()
        {
            byte[] randomBytes = new byte[64];

            using var generator = RandomNumberGenerator.Create();

            generator.GetBytes(randomBytes);

            return Convert.ToBase64String(randomBytes);
        }

        public string HashRefreshToken(string token)
        {
            byte[] tokenBytes = Encoding.UTF8.GetBytes(token);

            byte[] hashBytes = SHA256.HashData(tokenBytes);

            return Convert.ToHexString(hashBytes);
        }
    }
}
