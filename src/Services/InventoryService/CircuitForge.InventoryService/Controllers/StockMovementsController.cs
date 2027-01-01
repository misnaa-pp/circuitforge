
using CircuitForge.InventoryService.DTOs;
using CircuitForge.InventoryService.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CircuitForge.InventoryService.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class StockMovementsController : ControllerBase
    {
        private readonly IStockMovementService _stockMovementService;

        public StockMovementsController(
            IStockMovementService stockMovementService)
        {
            _stockMovementService = stockMovementService;
        }

        [HttpPost("in")]
        public async Task<IActionResult> AddStock(
            AddStockRequest request)
        {
            try
            {
                await _stockMovementService.AddStockAsync(request);

                return Ok(new
                {
                    message = "Stock added successfully."
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("out")]
        public async Task<IActionResult> DeductStock(
            DeductStockRequest request)
        {
            try
            {
                await _stockMovementService.DeductStockAsync(request);

                return Ok(new
                {
                    message = "Stock deducted successfully."
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("bulk-out")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeductMultipleStock(
               [FromBody] List<DeductStockRequest> requests)
        {
            try
            {
                await _stockMovementService
                    .DeductMultipleStockAsync(requests);

                return Ok(new
                {
                    message = "Multiple stock deductions completed successfully."
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("material/{rawMaterialId:int}")]
        public async Task<IActionResult> GetMovements(
            int rawMaterialId)
        {
            try
            {
                var movements =
                    await _stockMovementService
                        .GetMovementsByMaterialIdAsync(rawMaterialId);

                return Ok(movements);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }
    }
}
