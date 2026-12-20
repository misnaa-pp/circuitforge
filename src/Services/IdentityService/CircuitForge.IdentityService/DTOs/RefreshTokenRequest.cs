
using System.ComponentModel.DataAnnotations;

namespace CircuitForge.IdentityService.DTOs
{
    public class RefreshTokenRequest
    {
        [Required]
        public string RefreshToken { get; set; } = string.Empty;
    }
}
