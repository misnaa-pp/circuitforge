
using CircuitForge.InventoryService.Entities;
using Microsoft.EntityFrameworkCore;

namespace CircuitForge.InventoryService.Data
{
    public class CircuitForgeInventoryDbContext : DbContext
    {
        public CircuitForgeInventoryDbContext(
            DbContextOptions<CircuitForgeInventoryDbContext> options)
            : base(options)
        {
        }

        public DbSet<RawMaterial> RawMaterials { get; set; }

        public DbSet<StockMovement> StockMovements { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<RawMaterial>(entity =>
            {
                entity.HasKey(r => r.Id);

                entity.Property(r => r.MaterialCode)
                    .IsRequired()
                    .HasMaxLength(30);

                entity.HasIndex(r => r.MaterialCode)
                    .IsUnique();

                entity.Property(r => r.Name)
                    .IsRequired()
                    .HasMaxLength(150);

                entity.Property(r => r.Unit)
                    .IsRequired()
                    .HasMaxLength(20);

                entity.Property(r => r.CurrentStock)
                    .HasPrecision(18, 2);

                entity.Property(r => r.ReorderLevel)
                    .HasPrecision(18, 2);
            });

            modelBuilder.Entity<StockMovement>(entity =>
            {
                entity.HasKey(s => s.Id);

                entity.Property(s => s.MovementType)
                    .IsRequired()
                    .HasMaxLength(10);

                entity.Property(s => s.Quantity)
                    .HasPrecision(18, 2);

                entity.Property(s => s.ReferenceNumber)
                    .HasMaxLength(50);

                entity.Property(s => s.Remarks)
                    .HasMaxLength(250);

                entity.HasOne(s => s.RawMaterial)
                    .WithMany()
                    .HasForeignKey(s => s.RawMaterialId)
                    .OnDelete(DeleteBehavior.Restrict);
            });
        }
    }
}
