using Microsoft.EntityFrameworkCore;
using ZapateriaJoselito.Backend.Models;

namespace ZapateriaJoselito.Backend.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Categoria> Categorias { get; set; }
        public DbSet<Producto> Productos { get; set; }
        public DbSet<Venta> Ventas { get; set; }
        public DbSet<DetalleVenta> DetallesVenta { get; set; }
        public DbSet<MetodoPago> MetodosPago { get; set; }
        public DbSet<Usuario> Usuarios { get; set; }
        public DbSet<Reclamacion> Reclamaciones { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Producto>()
                .HasOne(p => p.Categoria)
                .WithMany(c => c.Productos)
                .HasForeignKey(p => p.IdCategorias);

            modelBuilder.Entity<Venta>()
                .HasOne(v => v.Usuario)
                .WithMany(u => u.Ventas)
                .HasForeignKey(v => v.IdUsuarios);

            modelBuilder.Entity<Venta>()
                .HasOne(v => v.MetodoPago)
                .WithMany(mp => mp.Ventas)
                .HasForeignKey(v => v.IdMetodosPago);

            modelBuilder.Entity<DetalleVenta>()
                .HasOne(dv => dv.Venta)
                .WithMany(v => v.Detalles)
                .HasForeignKey(dv => dv.VentaId);

            modelBuilder.Entity<DetalleVenta>()
                .HasOne(dv => dv.Producto)
                .WithMany(p => p.DetallesVenta)
                .HasForeignKey(dv => dv.ProductoId);

            modelBuilder.Entity<Reclamacion>()
                .HasOne(r => r.Usuario)
                .WithMany(u => u.Reclamaciones)
                .HasForeignKey(r => r.IdUsuarios);

            base.OnModelCreating(modelBuilder);
        }
    }
}