
namespace CircuitForge.ProductionService.Entities;

public class BillOfMaterial
{
    public int Id { get; set; }

    public string BOMCode { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;

    public int ProductId { get; set; }

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Product? Product { get; set; }

    public ICollection<BOMItem> Items { get; set; } = new List<BOMItem>();
}
