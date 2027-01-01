
using CircuitForge.ProductionService.Data;
using CircuitForge.ProductionService.DTOs;
using CircuitForge.ProductionService.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CircuitForge.ProductionService.Controllers;

[ApiController]
[Route("api/production/boms")]
[Authorize]
public class BOMsController : ControllerBase
{
    private readonly CircuitForgeProductionDbContext _context;

    public BOMsController(CircuitForgeProductionDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetAllBOMs()
    {
        var boms = await _context.BillOfMaterials
            .Include(b => b.Product)
            .Include(b => b.Items)
            .OrderBy(b => b.BOMCode)
            .Select(b => new
            {
                b.Id,
                b.BOMCode,
                b.Name,
                b.ProductId,
                ProductName = b.Product!.Name,
                b.IsActive,
                Items = b.Items.Select(i => new
                {
                    i.Id,
                    i.RawMaterialId,
                    i.QuantityRequired
                })
            })
            .ToListAsync();

        return Ok(boms);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetBOMById(int id)
    {
        var bom = await _context.BillOfMaterials
            .Include(b => b.Product)
            .Include(b => b.Items)
            .FirstOrDefaultAsync(b => b.Id == id);

        if (bom == null)
            return NotFound(new { message = "BOM not found." });

        return Ok(new
        {
            bom.Id,
            bom.BOMCode,
            bom.Name,
            bom.ProductId,
            ProductName = bom.Product?.Name,
            bom.IsActive,
            Items = bom.Items.Select(i => new
            {
                i.Id,
                i.RawMaterialId,
                i.QuantityRequired
            })
        });
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateBOM(CreateBOMDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.BOMCode) ||
            string.IsNullOrWhiteSpace(dto.Name) ||
            dto.ProductId <= 0 ||
            dto.Items == null ||
            !dto.Items.Any())
        {
            return BadRequest(new
            {
                message = "Enter valid BOM details and at least one BOM item."
            });
        }

        if (dto.Items.Any(i =>
            i.RawMaterialId <= 0 || i.QuantityRequired <= 0))
        {
            return BadRequest(new
            {
                message = "Raw material IDs and required quantities must be greater than zero."
            });
        }

        if (dto.Items.GroupBy(i => i.RawMaterialId)
            .Any(g => g.Count() > 1))
        {
            return BadRequest(new
            {
                message = "A raw material cannot be added more than once to the same BOM."
            });
        }

        var productExists = await _context.Products
            .AnyAsync(p => p.Id == dto.ProductId && p.IsActive);

        if (!productExists)
        {
            return BadRequest(new
            {
                message = "Product does not exist or is inactive."
            });
        }

        var codeExists = await _context.BillOfMaterials
            .AnyAsync(b => b.BOMCode == dto.BOMCode.Trim());

        if (codeExists)
        {
            return Conflict(new
            {
                message = "BOM code already exists."
            });
        }

        var bom = new BillOfMaterial
        {
            BOMCode = dto.BOMCode.Trim(),
            Name = dto.Name.Trim(),
            ProductId = dto.ProductId,
            IsActive = true,
            CreatedAt = DateTime.UtcNow,
            Items = dto.Items.Select(i => new BOMItem
            {
                RawMaterialId = i.RawMaterialId,
                QuantityRequired = i.QuantityRequired
            }).ToList()
        };

        _context.BillOfMaterials.Add(bom);

        await _context.SaveChangesAsync();

        return CreatedAtAction(
         nameof(GetBOMById),
         new { id = bom.Id },
         new
      {
        bom.Id,
        bom.BOMCode,
        bom.Name,
        bom.ProductId,
        bom.IsActive,
        Items = bom.Items.Select(i => new
        {
            i.Id,
            i.RawMaterialId,
            i.QuantityRequired
        }).ToList()
    });
    }


    // PUT: api/production/boms/1
    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateBOM(
        int id,
        UpdateBOMDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Name) ||
            dto.Items == null ||
            !dto.Items.Any())
        {
            return BadRequest(new
            {
                message = "Enter a valid BOM name and at least one BOM item."
            });
        }

        if (dto.Items.Any(i =>
            i.RawMaterialId <= 0 || i.QuantityRequired <= 0))
        {
            return BadRequest(new
            {
                message = "Raw material IDs and quantities must be greater than zero."
            });
        }

        if (dto.Items.GroupBy(i => i.RawMaterialId)
            .Any(g => g.Count() > 1))
        {
            return BadRequest(new
            {
                message = "Duplicate raw materials are not allowed."
            });
        }

        var bom = await _context.BillOfMaterials
            .Include(b => b.Items)
            .FirstOrDefaultAsync(b => b.Id == id);

        if (bom == null)
        {
            return NotFound(new
            {
                message = "BOM not found."
            });
        }

        bom.Name = dto.Name.Trim();

        _context.BOMItems.RemoveRange(bom.Items);

        bom.Items = dto.Items.Select(i => new BOMItem
        {
            BillOfMaterialId = bom.Id,
            RawMaterialId = i.RawMaterialId,
            QuantityRequired = i.QuantityRequired
        }).ToList();

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "BOM updated successfully.",
            bom.Id,
            bom.BOMCode,
            bom.Name,
            bom.ProductId,
            Items = bom.Items.Select(i => new
            {
                i.RawMaterialId,
                i.QuantityRequired
            })
        });
    }


    [HttpPatch("{id}/deactivate")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeactivateBOM(int id)
    {
        var bom = await _context.BillOfMaterials
            .FindAsync(id);

        if (bom == null)
        {
            return NotFound(new
            {
                message = "BOM not found."
            });
        }

        bom.IsActive = false;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "BOM deactivated successfully."
        });
    }


    [HttpPatch("{id}/activate")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ActivateBOM(int id)
    {
        var bom = await _context.BillOfMaterials
            .FindAsync(id);

        if (bom == null)
        {
            return NotFound(new
            {
                message = "BOM not found."
            });
        }

        bom.IsActive = true;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "BOM activated successfully."
        });
    }



}
