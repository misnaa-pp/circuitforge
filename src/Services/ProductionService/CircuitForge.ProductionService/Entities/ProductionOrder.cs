namespace CircuitForge.ProductionService.Entities;

public class ProductionOrder
{
    public int Id { get; set; }

    public string OrderNumber { get; set; } = string.Empty;

    public int ProductId { get; set; }

    public int BillOfMaterialId { get; set; }

    public int PlannedQuantity { get; set; }

    public int CompletedQuantity { get; set; } = 0;

    public string Status { get; set; } = "Pending";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? StartDate { get; set; }

    public DateTime? CompletedAt { get; set; }

    public Product? Product { get; set; }

    public BillOfMaterial? BillOfMaterial { get; set; }
}