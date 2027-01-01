namespace CircuitForge.ProductionService.DTOs;

public class CreateProductionOrderDto
{
    public string OrderNumber { get; set; } = string.Empty;

    public int ProductId { get; set; }

    public int BillOfMaterialId { get; set; }

    public int PlannedQuantity { get; set; }
}