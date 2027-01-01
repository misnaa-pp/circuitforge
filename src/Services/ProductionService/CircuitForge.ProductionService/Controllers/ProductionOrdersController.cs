using CircuitForge.ProductionService.Data;
using CircuitForge.ProductionService.DTOs;
using CircuitForge.ProductionService.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CircuitForge.ProductionService.Controllers;

[ApiController]
[Route("api/production/orders")]
[Authorize]
public class ProductionOrdersController : ControllerBase
{
    private readonly CircuitForgeProductionDbContext _context;
    private readonly IHttpClientFactory _httpClientFactory;

    public ProductionOrdersController(
    CircuitForgeProductionDbContext context,
    IHttpClientFactory httpClientFactory)
    {
        _context = context;
        _httpClientFactory = httpClientFactory;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var orders = await _context.ProductionOrders
            .Include(o => o.Product)
            .Include(o => o.BillOfMaterial)
            .OrderByDescending(o => o.CreatedAt)
            .Select(o => new
            {
                o.Id,
                o.OrderNumber,
                o.ProductId,
                ProductName = o.Product!.Name,
                o.BillOfMaterialId,
                BOMCode = o.BillOfMaterial!.BOMCode,
                o.PlannedQuantity,
                o.CompletedQuantity,
                o.Status,
                o.CreatedAt,
                o.StartDate,
                o.CompletedAt
            })
            .ToListAsync();

        return Ok(orders);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var order = await _context.ProductionOrders
            .Include(o => o.Product)
            .Include(o => o.BillOfMaterial)
            .Where(o => o.Id == id)
            .Select(o => new
            {
                o.Id,
                o.OrderNumber,
                o.ProductId,
                ProductName = o.Product!.Name,
                o.BillOfMaterialId,
                BOMCode = o.BillOfMaterial!.BOMCode,
                o.PlannedQuantity,
                o.CompletedQuantity,
                o.Status,
                o.CreatedAt,
                o.StartDate,
                o.CompletedAt
            })
            .FirstOrDefaultAsync();

        if (order == null)
            return NotFound("Production order not found.");

        return Ok(order);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create(CreateProductionOrderDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.OrderNumber))
            return BadRequest("Order number is required.");

        if (dto.PlannedQuantity <= 0)
            return BadRequest("Planned quantity must be greater than zero.");

        var duplicateOrder = await _context.ProductionOrders
            .AnyAsync(o => o.OrderNumber == dto.OrderNumber);

        if (duplicateOrder)
            return BadRequest("Order number already exists.");

        var product = await _context.Products
            .FirstOrDefaultAsync(p => p.Id == dto.ProductId && p.IsActive);

        if (product == null)
            return BadRequest("Product not found or inactive.");

        var bom = await _context.BillOfMaterials
            .FirstOrDefaultAsync(b =>
                b.Id == dto.BillOfMaterialId &&
                b.ProductId == dto.ProductId &&
                b.IsActive);

        if (bom == null)
            return BadRequest("Active BOM not found for the selected product.");

        var order = new ProductionOrder
        {
            OrderNumber = dto.OrderNumber.Trim(),
            ProductId = dto.ProductId,
            BillOfMaterialId = dto.BillOfMaterialId,
            PlannedQuantity = dto.PlannedQuantity,
            CompletedQuantity = 0,
            Status = "Pending"
        };

        _context.ProductionOrders.Add(order);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetById),
            new { id = order.Id },
            order);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(
        int id,
        UpdateProductionOrderDto dto)
    {
        var order = await _context.ProductionOrders.FindAsync(id);

        if (order == null)
            return NotFound("Production order not found.");

        if (order.Status != "Pending")
            return BadRequest("Only pending production orders can be updated.");

        if (dto.PlannedQuantity <= 0)
            return BadRequest("Planned quantity must be greater than zero.");

        order.PlannedQuantity = dto.PlannedQuantity;

        await _context.SaveChangesAsync();

        return Ok(order);
    }

    [HttpPatch("{id}/status")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] string status)
    {
        var order = await _context.ProductionOrders
    .Include(o => o.BillOfMaterial)
    .ThenInclude(b => b!.Items)
    .FirstOrDefaultAsync(o => o.Id == id);

        if (order == null)
            return NotFound("Production order not found.");

        var validTransition =
    (order.Status == "Pending" &&
        (status == "Approved" || status == "Cancelled"))
    ||
    (order.Status == "Approved" &&
        (status == "InProgress" || status == "Cancelled"))
    ||
    (order.Status == "InProgress" &&
        (status == "Completed" || status == "Cancelled"));

        if (!validTransition)
            return BadRequest("Invalid status transition.");

        if (status == "InProgress")
        {
            var client = _httpClientFactory.CreateClient("InventoryService");

            var token = Request.Headers.Authorization
                .ToString()
                .Replace("Bearer ", "");

            if (string.IsNullOrWhiteSpace(token))
                return Unauthorized("Authentication token is missing.");

            client.DefaultRequestHeaders.Authorization =
                new System.Net.Http.Headers.AuthenticationHeaderValue(
                    "Bearer", token);

            var deductionRequests = order.BillOfMaterial!.Items
                .Select(item => new DeductStockRequestDto
                {
                    RawMaterialId = item.RawMaterialId,

                    Quantity = item.QuantityRequired *
                               order.PlannedQuantity,

                    ReferenceNumber = order.OrderNumber,

                    Remarks = "Raw material consumed for production."
                })
                .ToList();

            HttpResponseMessage response;

            try
            {
                response = await client.PostAsJsonAsync(
                    "api/stockmovements/bulk-out",
                    deductionRequests);
            }
            catch (OperationCanceledException)
            {
                return StatusCode(
                    StatusCodes.Status504GatewayTimeout,
                    "Inventory Service request timed out.");
            }
            catch (HttpRequestException)
            {
                return StatusCode(
                    StatusCodes.Status502BadGateway,
                    "Unable to communicate with Inventory Service.");
            }

            if (!response.IsSuccessStatusCode)
            {
                var errorMessage = await response.Content.ReadAsStringAsync();

                return StatusCode(
                    (int)response.StatusCode,
                    errorMessage);
            }

            order.StartDate = DateTime.UtcNow;
        }

        if (status == "Completed")
        {
            if (order.CompletedQuantity != order.PlannedQuantity)
                return BadRequest(
                    "Completed quantity must equal planned quantity before completion.");

            order.CompletedAt = DateTime.UtcNow;
        }

        order.Status = status;

        await _context.SaveChangesAsync();

        return Ok(order);
    }

    [HttpPatch("{id}/completed-quantity")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateCompletedQuantity(
        int id,
        [FromBody] int completedQuantity)
    {
        var order = await _context.ProductionOrders.FindAsync(id);

        if (order == null)
            return NotFound("Production order not found.");

        if (order.Status != "InProgress")
            return BadRequest("Completed quantity can only be updated while production is in progress.");

        if (completedQuantity < 0 ||
            completedQuantity > order.PlannedQuantity)
            return BadRequest("Completed quantity must be between zero and planned quantity.");

        order.CompletedQuantity = completedQuantity;

        await _context.SaveChangesAsync();

        return Ok(order);
    }

    [HttpGet("{id}/material-requirements")]
    public async Task<IActionResult> GetMaterialRequirements(int id)
    {
        var order = await _context.ProductionOrders
            .Include(o => o.BillOfMaterial)
            .ThenInclude(b => b!.Items)
            .FirstOrDefaultAsync(o => o.Id == id);

        if (order == null)
            return NotFound("Production order not found.");

        var requirements = order.BillOfMaterial!.Items
            .Select(item => new MaterialRequirementDto
            {
                RawMaterialId = item.RawMaterialId,
                QuantityPerUnit = item.QuantityRequired,
                TotalRequired = item.QuantityRequired * order.PlannedQuantity
            })
            .ToList();

        return Ok(new
        {
            order.OrderNumber,
            order.PlannedQuantity,
            MaterialRequirements = requirements
        });
    }

    [HttpGet("{id}/material-availability")]
    public async Task<IActionResult> CheckMaterialAvailability(int id)
    {
        // 1. Get the production order and its BOM items.
        var order = await _context.ProductionOrders
            .Include(o => o.BillOfMaterial)
                .ThenInclude(b => b.Items)
            .FirstOrDefaultAsync(o => o.Id == id);

        if (order == null)
        {
            return NotFound("Production order not found.");
        }

        if (order.BillOfMaterial == null)
        {
            return BadRequest("Bill of Materials not found for this order.");
        }

        // 2. Create an Inventory Service HTTP client.
        var client = _httpClientFactory.CreateClient("InventoryService");

        // 3. Forward the current user's JWT token.
        using var request = new HttpRequestMessage(
            HttpMethod.Get,
            "api/rawmaterials");

        var authorizationHeader = Request.Headers.Authorization.ToString();

        if (!string.IsNullOrWhiteSpace(authorizationHeader))
        {
            request.Headers.TryAddWithoutValidation(
                "Authorization",
                authorizationHeader);
        }

        // 4. Request raw material information from Inventory Service.
        HttpResponseMessage response;

        try
        {
            response = await client.SendAsync(request);
        }
        catch (OperationCanceledException)
        {
            return StatusCode(
                StatusCodes.Status504GatewayTimeout,
                "Inventory Service request timed out.");
        }
        catch (HttpRequestException)
        {
            return StatusCode(
                StatusCodes.Status502BadGateway,
                "Unable to communicate with Inventory Service.");
        }

        List<InventoryRawMaterialResponseDto>? rawMaterials;

        using (response)
        {
            // 5. Check whether Inventory Service returned a successful response.
            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();

                return StatusCode(
                    (int)response.StatusCode,
                    $"Inventory Service error: {error}");
            }

            // 6. Convert the JSON response into a list of raw materials.
            try
            {
                rawMaterials = await response.Content
                    .ReadFromJsonAsync<List<InventoryRawMaterialResponseDto>>();
            }
            catch (System.Text.Json.JsonException)
            {
                return StatusCode(
                    StatusCodes.Status502BadGateway,
                    "Invalid response received from Inventory Service.");
            }
        }

        if (rawMaterials == null)
        {
            return StatusCode(
                StatusCodes.Status502BadGateway,
                "No valid response received from Inventory Service.");
        }
        var availabilityList = order.BillOfMaterial.Items.Select(item =>
        {
            var rawMaterial = rawMaterials.FirstOrDefault(
                material => material.Id == item.RawMaterialId);

            var requiredQuantity =
                item.QuantityRequired * order.PlannedQuantity;

            var availableQuantity = rawMaterial?.CurrentStock ?? 0;

            var shortageQuantity = Math.Max(
                0,
                requiredQuantity - availableQuantity);

            return new
            {
                RawMaterialId = item.RawMaterialId,

                RawMaterialName = rawMaterial?.Name ?? "Unknown Material",

                RequiredQuantity = requiredQuantity,

                AvailableQuantity = availableQuantity,

                ShortageQuantity = shortageQuantity,

                Unit = rawMaterial?.Unit ?? "Unknown",

                IsAvailable = availableQuantity >= requiredQuantity
            };
        }).ToList();

        var isFullyAvailable = availabilityList.All(
            material => material.IsAvailable);

        return Ok(new
        {
            ProductionOrderId = order.Id,

            OrderNumber = order.OrderNumber,

            PlannedQuantity = order.PlannedQuantity,

            IsFullyAvailable = isFullyAvailable,

            Materials = availabilityList
        });
    }
}