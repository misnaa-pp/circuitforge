
using CircuitForge.ProductionService.Entities;
using Microsoft.EntityFrameworkCore;

namespace CircuitForge.ProductionService.Data;

public class CircuitForgeProductionDbContext : DbContext
{
    public CircuitForgeProductionDbContext(
        DbContextOptions<CircuitForgeProductionDbContext> options)
        : base(options)
    {
    }

    public DbSet<Product> Products { get; set; }

    public DbSet<BillOfMaterial> BillOfMaterials { get; set; }

    public DbSet<BOMItem> BOMItems { get; set; }

    public DbSet<ProductionOrder> ProductionOrders { get; set; }


    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Product>(entity =>
        {
            entity.HasKey(p => p.Id);

            entity.Property(p => p.ProductCode)
                .IsRequired()
                .HasMaxLength(50);

            entity.HasIndex(p => p.ProductCode)
                .IsUnique();

            entity.Property(p => p.Name)
                .IsRequired()
                .HasMaxLength(150);

            entity.Property(p => p.Description)
                .HasMaxLength(500);

            entity.Property(p => p.SellingPrice)
                .HasPrecision(18, 2);

            entity.Property(p => p.IsActive)
                .HasDefaultValue(true);

            entity.Property(p => p.CreatedAt)
                .IsRequired();
        });

        modelBuilder.Entity<BillOfMaterial>(entity =>
        {
            entity.HasKey(b => b.Id);

            entity.Property(b => b.BOMCode)
                .IsRequired()
                .HasMaxLength(50);

            entity.HasIndex(b => b.BOMCode)
                .IsUnique();

            entity.Property(b => b.Name)
                .IsRequired()
                .HasMaxLength(150);

            entity.Property(b => b.IsActive)
                .HasDefaultValue(true);

            entity.HasOne(b => b.Product)
                .WithMany()
                .HasForeignKey(b => b.ProductId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<BOMItem>(entity =>
        {
            entity.HasKey(i => i.Id);

            entity.Property(i => i.QuantityRequired)
                .HasPrecision(18, 3);

            entity.HasOne(i => i.BillOfMaterial)
                .WithMany(b => b.Items)
                .HasForeignKey(i => i.BillOfMaterialId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(i => new { i.BillOfMaterialId, i.RawMaterialId })
                .IsUnique();
        });

        modelBuilder.Entity<ProductionOrder>(entity =>
        {
            entity.HasKey(p => p.Id);

            entity.Property(p => p.OrderNumber)
                .IsRequired()
                .HasMaxLength(50);

            entity.HasIndex(p => p.OrderNumber)
                .IsUnique();

            entity.Property(p => p.Status)
                .IsRequired()
                .HasMaxLength(30);

            entity.HasOne(p => p.Product)
                .WithMany()
                .HasForeignKey(p => p.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(p => p.BillOfMaterial)
                .WithMany()
                .HasForeignKey(p => p.BillOfMaterialId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
