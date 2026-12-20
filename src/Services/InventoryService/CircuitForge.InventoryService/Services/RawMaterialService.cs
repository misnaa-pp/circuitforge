
using CircuitForge.InventoryService.Data;
using CircuitForge.InventoryService.DTOs;
using CircuitForge.InventoryService.Entities;
using CircuitForge.InventoryService.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CircuitForge.InventoryService.Services
{
    public class RawMaterialService : IRawMaterialService
    {
        private readonly CircuitForgeInventoryDbContext _context;

        public RawMaterialService(
            CircuitForgeInventoryDbContext context)
        {
            _context = context;
        }

        public async Task<RawMaterialResponse> CreateRawMaterialAsync(
            CreateRawMaterialRequest request)
        {
            var materialCode = request.MaterialCode.Trim().ToUpperInvariant();

            var existingMaterial = await _context.RawMaterials
                .AnyAsync(m => m.MaterialCode == materialCode);

            if (existingMaterial)
            {
                throw new InvalidOperationException(
                    "A raw material with this material code already exists.");
            }

            var material = new RawMaterial
            {
                MaterialCode = materialCode,
                Name = request.Name.Trim(),
                Unit = request.Unit.Trim(),
                CurrentStock = request.CurrentStock,
                ReorderLevel = request.ReorderLevel,
                IsActive = true
            };

            _context.RawMaterials.Add(material);

            if (material.CurrentStock > 0)
            {
                var movement = new StockMovement
                {
                    RawMaterial = material,
                    MovementType = "IN",
                    Quantity = material.CurrentStock,
                    ReferenceNumber = "OPENING-STOCK",
                    Remarks = "Initial stock entry"
                };

                _context.StockMovements.Add(movement);
            }

            await _context.SaveChangesAsync();

            return MapToResponse(material);
        }

        public async Task<List<RawMaterialResponse>> GetAllRawMaterialsAsync()
        {
            var materials = await _context.RawMaterials
                .AsNoTracking()
                .OrderBy(m => m.Name)
                .ToListAsync();

            return materials.Select(MapToResponse).ToList();
        }

        public async Task<RawMaterialResponse> GetRawMaterialByIdAsync(int id)
        {
            var material = await _context.RawMaterials
                .AsNoTracking()
                .FirstOrDefaultAsync(m => m.Id == id);

            if (material == null)
            {
                throw new KeyNotFoundException("Raw material not found.");
            }

            return MapToResponse(material);
        }

        public async Task UpdateRawMaterialAsync(
            int id,
            UpdateRawMaterialRequest request)
        {
            var material = await _context.RawMaterials.FindAsync(id);

            if (material == null)
            {
                throw new KeyNotFoundException("Raw material not found.");
            }

            material.Name = request.Name.Trim();
            material.Unit = request.Unit.Trim();
            material.ReorderLevel = request.ReorderLevel;

            await _context.SaveChangesAsync();
        }

        public async Task DeactivateRawMaterialAsync(int id)
        {
            var material = await _context.RawMaterials.FindAsync(id);

            if (material == null)
            {
                throw new KeyNotFoundException("Raw material not found.");
            }

            material.IsActive = false;

            await _context.SaveChangesAsync();
        }

        public async Task<bool> ActivateAsync(int id)
        {
            var material = await _context.RawMaterials.FindAsync(id);

            if (material == null)
                return false;

            material.IsActive = true;

            await _context.SaveChangesAsync();

            return true;
        }

        private static RawMaterialResponse MapToResponse(
            RawMaterial material)
        {
            return new RawMaterialResponse
            {
                Id = material.Id,
                MaterialCode = material.MaterialCode,
                Name = material.Name,
                Unit = material.Unit,
                CurrentStock = material.CurrentStock,
                ReorderLevel = material.ReorderLevel,
                IsLowStock = material.CurrentStock < material.ReorderLevel,
                IsActive = material.IsActive,
                CreatedAt = material.CreatedAt
            };
        }
    }
}
