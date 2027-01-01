namespace CircuitForge.ProductionService.DTOs;

public class DeductStockRequestDto
{
    public int RawMaterialId { get; set; }

    public decimal Quantity { get; set; }

    public string? ReferenceNumber { get; set; }

    public string? Remarks { get; set; }
}