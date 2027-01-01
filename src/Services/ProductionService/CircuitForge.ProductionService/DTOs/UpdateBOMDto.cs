
namespace CircuitForge.ProductionService.DTOs;

public class UpdateBOMDto
{
    public string Name { get; set; } = string.Empty;

    public List<CreateBOMItemDto> Items { get; set; } = new();
}
