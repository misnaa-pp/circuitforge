using CircuitForge.IdentityService.Data;
using CircuitForge.IdentityService.DTOs;
using CircuitForge.IdentityService.Entities;
using CircuitForge.IdentityService.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CircuitForge.IdentityService.Services
{
    public class UserManagementService : IUserManagementService
    {
        private readonly CircuitForgeIdentityDbContext _context;

        public UserManagementService(
            CircuitForgeIdentityDbContext context)
        {
            _context = context;
        }

        public async Task<List<AdminUserResponse>> GetAllUsersAsync()
        {
            return await _context.Users
                .AsNoTracking()
                .Select(user => new AdminUserResponse
                {
                    Id = user.Id,
                    FullName = user.FullName,
                    Email = user.Email,
                    Role = user.Role,
                    IsActive = user.IsActive,
                    CreatedAt = user.CreatedAt
                })
                .ToListAsync();
        }

        public async Task UpdateUserStatusAsync(
            int userId,
            UpdateUserStatusRequest request)
        {
            var user = await _context.Users.FindAsync(userId);

            if (user == null)
            {
                throw new KeyNotFoundException("User not found.");
            }

            user.IsActive = request.IsActive;

            await _context.SaveChangesAsync();
        }

        public async Task UpdateUserRoleAsync(
            int userId,
            UpdateUserRoleRequest request)
        {
            var user = await _context.Users.FindAsync(userId);

            if (user == null)
            {
                throw new KeyNotFoundException("User not found.");
            }

            var allowedRoles = new[] { "Admin", "Employee" };

            if (!allowedRoles.Contains(
                request.Role,
                StringComparer.OrdinalIgnoreCase))
            {
                throw new ArgumentException(
                    "Invalid role. Allowed roles are Admin and Employee.");
            }

            user.Role = allowedRoles.First(
                role => role.Equals(
                    request.Role,
                    StringComparison.OrdinalIgnoreCase));

            await _context.SaveChangesAsync();
        }
    }
}