namespace CircuitForge.ProductionService.DTOs;

public class MaterialAvailabilityDto
{
    public int RawMaterialId { get; set; }

    public string MaterialName { get; set; } = string.Empty;

    public decimal RequiredQuantity { get; set; }

    public decimal AvailableQuantity { get; set; }

    public decimal ShortageQuantity { get; set; }

    public string Unit { get; set; } = string.Empty;

    public bool IsAvailable { get; set; }
}