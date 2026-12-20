
using Microsoft.EntityFrameworkCore;

namespace CircuitForge.ProductionService.Data
{
    public class CircuitForgeProductionDbContext : DbContext
    {
        public CircuitForgeProductionDbContext(
            DbContextOptions<CircuitForgeProductionDbContext> options)
            : base(options)
        {
        }
    }
}
