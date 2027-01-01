
namespace CircuitForge.ProductionService.DTOs;

public class CreateBOMItemDto
{
    public int RawMaterialId { get; set; }

    public decimal QuantityRequired { get; set; }
}
