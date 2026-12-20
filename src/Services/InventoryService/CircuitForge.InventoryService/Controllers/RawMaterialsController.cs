
using CircuitForge.InventoryService.DTOs;
using CircuitForge.InventoryService.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CircuitForge.InventoryService.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class RawMaterialsController : ControllerBase
    {
        private readonly IRawMaterialService _rawMaterialService;

        public RawMaterialsController(
            IRawMaterialService rawMaterialService)
        {
            _rawMaterialService = rawMaterialService;
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateRawMaterial(
            [FromBody] CreateRawMaterialRequest request)
        {
            try
            {
                var result = await _rawMaterialService
                    .CreateRawMaterialAsync(request);

                return CreatedAtAction(
                    nameof(GetRawMaterialById),
                    new { id = result.Id },
                    result);
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetAllRawMaterials()
        {
            var materials = await _rawMaterialService
                .GetAllRawMaterialsAsync();

            return Ok(materials);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetRawMaterialById(int id)
        {
            try
            {
                var material = await _rawMaterialService
                    .GetRawMaterialByIdAsync(id);

                return Ok(material);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        [HttpPut("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateRawMaterial(
            int id,
            [FromBody] UpdateRawMaterialRequest request)
        {
            try
            {
                await _rawMaterialService
                    .UpdateRawMaterialAsync(id, request);

                return Ok(new
                {
                    message = "Raw material updated successfully."
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        [HttpPatch("{id:int}/deactivate")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeactivateRawMaterial(int id)
        {
            try
            {
                await _rawMaterialService
                    .DeactivateRawMaterialAsync(id);

                return Ok(new
                {
                    message = "Raw material deactivated successfully."
                });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        [HttpPatch("{id:int}/activate")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Activate(int id)
        {
            var result = await _rawMaterialService.ActivateAsync(id);

            if (!result)
                return NotFound(new { message = "Material not found." });

            return Ok(new { message = "Material activated successfully." });
        }
    }
}
