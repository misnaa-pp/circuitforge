using CircuitForge.IdentityService.DTOs;

namespace CircuitForge.IdentityService.Interfaces
{
    public interface IUserManagementService
    {
        Task<List<AdminUserResponse>> GetAllUsersAsync();

        Task UpdateUserStatusAsync(int userId,UpdateUserStatusRequest request);

        Task UpdateUserRoleAsync(int userId,UpdateUserRoleRequest request);
    }
}