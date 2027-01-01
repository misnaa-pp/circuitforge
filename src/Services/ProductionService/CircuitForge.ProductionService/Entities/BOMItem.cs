
namespace CircuitForge.ProductionService.Entities;

public class BOMItem
{
    public int Id { get; set; }

    public int BillOfMaterialId { get; set; }

    public int RawMaterialId { get; set; }

    public decimal QuantityRequired { get; set; }

    public BillOfMaterial? BillOfMaterial { get; set; }
}
