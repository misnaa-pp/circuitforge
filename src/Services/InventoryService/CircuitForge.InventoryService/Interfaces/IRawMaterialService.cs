
using CircuitForge.InventoryService.DTOs;

namespace CircuitForge.InventoryService.Interfaces
{
    public interface IRawMaterialService
    {
        Task<RawMaterialResponse> CreateRawMaterialAsync(CreateRawMaterialRequest request);

        Task<List<RawMaterialResponse>> GetAllRawMaterialsAsync();

        Task<RawMaterialResponse> GetRawMaterialByIdAsync(int id);

        Task UpdateRawMaterialAsync(int id,UpdateRawMaterialRequest request);

        Task DeactivateRawMaterialAsync(int id);

        Task<bool> ActivateAsync(int id);
    }
}
