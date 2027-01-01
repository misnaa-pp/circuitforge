namespace CircuitForge.ProductionService.DTOs;

public class MaterialRequirementDto
{
    public int RawMaterialId { get; set; }

    public decimal QuantityPerUnit { get; set; }

    public decimal TotalRequired { get; set; }
}