namespace CircuitForge.ProductionService.DTOs;

public class CreateProductDto
{
    public string ProductCode { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }

    public decimal SellingPrice { get; set; }
}