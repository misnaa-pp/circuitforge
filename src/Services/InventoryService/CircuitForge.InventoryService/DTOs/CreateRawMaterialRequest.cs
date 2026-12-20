using System.ComponentModel.DataAnnotations;

namespace CircuitForge.InventoryService.DTOs
{
    public class CreateRawMaterialRequest
    {
        [Required]
        [StringLength(30)]
        public string MaterialCode { get; set; } = string.Empty;

        [Required]
        [StringLength(150)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [StringLength(20)]
        public string Unit { get; set; } = string.Empty;

        [Range(0, double.MaxValue)]
        public decimal CurrentStock { get; set; }

        [Range(0, double.MaxValue)]
        public decimal ReorderLevel { get; set; }
    }
}