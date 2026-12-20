namespace CircuitForge.InventoryService.DTOs
{
    public class RawMaterialResponse
    {
        public int Id { get; set; }

        public string MaterialCode { get; set; } = string.Empty;

        public string Name { get; set; } = string.Empty;

        public string Unit { get; set; } = string.Empty;

        public decimal CurrentStock { get; set; }

        public decimal ReorderLevel { get; set; }

        public bool IsLowStock { get; set; }

        public bool IsActive { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}