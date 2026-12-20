
namespace CircuitForge.InventoryService.Entities
{
    public class RawMaterial
    {
        public int Id { get; set; }

        public string MaterialCode { get; set; } = string.Empty;

        public string Name { get; set; } = string.Empty;

        public string Unit { get; set; } = string.Empty;

        public decimal CurrentStock { get; set; }

        public decimal ReorderLevel { get; set; }

        public bool IsActive { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
