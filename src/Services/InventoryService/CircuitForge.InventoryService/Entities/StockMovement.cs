
namespace CircuitForge.InventoryService.Entities
{
    public class StockMovement
    {
        public int Id { get; set; }

        public int RawMaterialId { get; set; }

        public string MovementType { get; set; } = string.Empty;

        public decimal Quantity { get; set; }

        public string? ReferenceNumber { get; set; }

        public string? Remarks { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public RawMaterial RawMaterial { get; set; } = null!;
    }
}
