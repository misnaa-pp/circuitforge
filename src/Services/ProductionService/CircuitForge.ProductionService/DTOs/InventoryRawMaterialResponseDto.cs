namespace CircuitForge.ProductionService.DTOs;

public class InventoryRawMaterialResponseDto
{
    public int Id { get; set; }

    public string MaterialCode { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;

    public string Unit { get; set; } = string.Empty;

    public decimal CurrentStock { get; set; }

    public bool IsActive { get; set; }
}