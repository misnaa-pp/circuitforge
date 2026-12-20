
using System.ComponentModel.DataAnnotations;

namespace CircuitForge.InventoryService.DTOs
{
    public class AddStockRequest
    {
        [Required]
        public int RawMaterialId { get; set; }

        [Range(0.01, double.MaxValue)]
        public decimal Quantity { get; set; }

        [StringLength(50)]
        public string? ReferenceNumber { get; set; }

        [StringLength(250)]
        public string? Remarks { get; set; }
    }
}
