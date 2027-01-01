
using CircuitForge.InventoryService.Data;
using CircuitForge.InventoryService.DTOs;
using CircuitForge.InventoryService.Entities;
using CircuitForge.InventoryService.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CircuitForge.InventoryService.Services
{
    public class StockMovementService : IStockMovementService
    {
        private readonly CircuitForgeInventoryDbContext _context;

        public StockMovementService(
            CircuitForgeInventoryDbContext context)
        {
            _context = context;
        }

        public async Task AddStockAsync(AddStockRequest request)
        {
            var material = await _context.RawMaterials
                .FirstOrDefaultAsync(x => x.Id == request.RawMaterialId);

            if (material == null)
                throw new KeyNotFoundException("Raw material not found.");

            if (!material.IsActive)
                throw new InvalidOperationException("Cannot add stock to an inactive material.");

            await using var transaction =
                await _context.Database.BeginTransactionAsync();

            material.CurrentStock += request.Quantity;

            var movement = new StockMovement
            {
                RawMaterialId = material.Id,
                MovementType = "IN",
                Quantity = request.Quantity,
                ReferenceNumber = request.ReferenceNumber,
                Remarks = request.Remarks
            };

            _context.StockMovements.Add(movement);

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();
        }

        public async Task DeductStockAsync(DeductStockRequest request)
        {
            var material = await _context.RawMaterials
                .FirstOrDefaultAsync(x => x.Id == request.RawMaterialId);

            if (material == null)
                throw new KeyNotFoundException("Raw material not found.");

            if (!material.IsActive)
                throw new InvalidOperationException("Cannot deduct stock from an inactive material.");

            if (material.CurrentStock < request.Quantity)
                throw new InvalidOperationException("Insufficient stock available.");

            await using var transaction =
                await _context.Database.BeginTransactionAsync();

            material.CurrentStock -= request.Quantity;

            var movement = new StockMovement
            {
                RawMaterialId = material.Id,
                MovementType = "OUT",
                Quantity = request.Quantity,
                ReferenceNumber = request.ReferenceNumber,
                Remarks = request.Remarks
            };

            _context.StockMovements.Add(movement);

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();
        }

        public async Task DeductMultipleStockAsync(List<DeductStockRequest> requests)
        {
            if (requests == null || requests.Count == 0)
                throw new InvalidOperationException(
                    "At least one stock deduction request is required.");

            if (requests.Any(x => x.Quantity <= 0))
                throw new InvalidOperationException(
                    "Deduction quantity must be greater than zero.");

            if (requests.GroupBy(x => x.RawMaterialId).Any(g => g.Count() > 1))
                throw new InvalidOperationException(
                    "Duplicate raw material IDs are not allowed.");

            await using var transaction =
                await _context.Database.BeginTransactionAsync();

            try
            {
                var materialIds = requests
                    .Select(x => x.RawMaterialId)
                    .ToList();

                var materials = await _context.RawMaterials
                    .Where(x => materialIds.Contains(x.Id))
                    .ToListAsync();

                if (materials.Count != requests.Count)
                    throw new KeyNotFoundException(
                        "One or more raw materials were not found.");

                foreach (var request in requests)
                {
                    var material = materials.First(
                        x => x.Id == request.RawMaterialId);

                    if (!material.IsActive)
                        throw new InvalidOperationException(
                            $"Material {material.Name} is inactive.");

                    if (material.CurrentStock < request.Quantity)
                        throw new InvalidOperationException(
                            $"Insufficient stock for {material.Name}.");
                }

                foreach (var request in requests)
                {
                    var material = materials.First(
                        x => x.Id == request.RawMaterialId);

                    material.CurrentStock -= request.Quantity;

                    _context.StockMovements.Add(new StockMovement
                    {
                        RawMaterialId = material.Id,
                        MovementType = "OUT",
                        Quantity = request.Quantity,
                        ReferenceNumber = request.ReferenceNumber,
                        Remarks = request.Remarks
                    });
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task<List<StockMovement>> GetMovementsByMaterialIdAsync(
            int rawMaterialId)
        {
            var materialExists = await _context.RawMaterials
                .AnyAsync(x => x.Id == rawMaterialId);

            if (!materialExists)
                throw new KeyNotFoundException("Raw material not found.");

            return await _context.StockMovements
                .AsNoTracking()
                .Where(x => x.RawMaterialId == rawMaterialId)
                .OrderByDescending(x => x.CreatedAt)
                .ToListAsync();
        }
    }
}
