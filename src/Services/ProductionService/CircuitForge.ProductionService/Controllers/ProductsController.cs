
using CircuitForge.ProductionService.Data;
using CircuitForge.ProductionService.DTOs;
using CircuitForge.ProductionService.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CircuitForge.ProductionService.Controllers;

[ApiController]
[Route("api/production/products")]
[Authorize]
public class ProductsController : ControllerBase
{
    private readonly CircuitForgeProductionDbContext _context;

    public ProductsController(CircuitForgeProductionDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetAllProducts()
    {
        var products = await _context.Products
            .OrderBy(p => p.Name)
            .ToListAsync();

        return Ok(products);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetProductById(int id)
    {
        var product = await _context.Products.FindAsync(id);

        if (product == null)
            return NotFound(new { message = "Product not found." });

        return Ok(product);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateProduct(
        CreateProductDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.ProductCode) ||
            string.IsNullOrWhiteSpace(dto.Name) ||
            dto.SellingPrice < 0)
        {
            return BadRequest(new
            {
                message = "Enter a valid product code, name and selling price."
            });
        }

        var codeExists = await _context.Products
            .AnyAsync(p => p.ProductCode == dto.ProductCode);

        if (codeExists)
            return Conflict(new { message = "Product code already exists." });

        var product = new Product
        {
            ProductCode = dto.ProductCode.Trim(),
            Name = dto.Name.Trim(),
            Description = dto.Description,
            SellingPrice = dto.SellingPrice,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        _context.Products.Add(product);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetProductById),
            new { id = product.Id },
            product);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateProduct(
        int id,
        UpdateProductDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.ProductCode) ||
            string.IsNullOrWhiteSpace(dto.Name) ||
            dto.SellingPrice < 0)
        {
            return BadRequest(new
            {
                message = "Enter valid product details."
            });
        }

        var product = await _context.Products.FindAsync(id);

        if (product == null)
            return NotFound(new { message = "Product not found." });

        var codeExists = await _context.Products
            .AnyAsync(p => p.ProductCode == dto.ProductCode && p.Id != id);

        if (codeExists)
            return Conflict(new { message = "Product code already exists." });

        product.ProductCode = dto.ProductCode.Trim();
        product.Name = dto.Name.Trim();
        product.Description = dto.Description;
        product.SellingPrice = dto.SellingPrice;
        product.IsActive = dto.IsActive;

        await _context.SaveChangesAsync();

        return Ok(product);
    }

    [HttpPatch("{id}/deactivate")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeactivateProduct(int id)
    {
        var product = await _context.Products.FindAsync(id);

        if (product == null)
            return NotFound(new { message = "Product not found." });

        product.IsActive = false;

        await _context.SaveChangesAsync();

        return Ok(new { message = "Product deactivated successfully." });
    }
}
