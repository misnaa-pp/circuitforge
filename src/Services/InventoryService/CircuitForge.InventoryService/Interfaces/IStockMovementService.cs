
using CircuitForge.InventoryService.DTOs;
using CircuitForge.InventoryService.Entities;

namespace CircuitForge.InventoryService.Interfaces
{
    public interface IStockMovementService
    {
        Task AddStockAsync(AddStockRequest request);

        Task DeductStockAsync(DeductStockRequest request);

        Task<List<StockMovement>> GetMovementsByMaterialIdAsync(int rawMaterialId);

        Task DeductMultipleStockAsync(List<DeductStockRequest> requests);
    }
}
