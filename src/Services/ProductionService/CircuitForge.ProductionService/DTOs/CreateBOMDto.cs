
namespace CircuitForge.ProductionService.DTOs;

public class CreateBOMDto
{
    public string BOMCode { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;

    public int ProductId { get; set; }

    public List<CreateBOMItemDto> Items { get; set; } = new();
}
