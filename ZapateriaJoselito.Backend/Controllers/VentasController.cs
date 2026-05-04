using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZapateriaJoselito.Backend.Data;
using ZapateriaJoselito.Backend.Models;

namespace ZapateriaJoselito.Backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class VentasController : ControllerBase
    {
        private readonly AppDbContext _context;

        public VentasController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/Ventas (Reporte para Admin y Logística)
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Venta>>> GetVentas()
        {
            return await _context.Ventas
                .Include(v => v.Usuario)
                .Include(v => v.MetodoPago)
                .Include(v => v.Detalles)
                .ThenInclude(d => d.Producto)
                .OrderByDescending(v => v.Fecha)
                .ToListAsync();
        }

        // POST: api/Ventas (Crear Venta)
        [HttpPost]
        public async Task<IActionResult> CrearVenta([FromBody] SolicitudVenta solicitud)
        {
            var usuarioExiste = await _context.Usuarios.AnyAsync(u => u.Id == solicitud.IdUsuarios);
            if (!usuarioExiste) return BadRequest($"Usuario ID {solicitud.IdUsuarios} no existe.");

            var metodoPagoExiste = await _context.MetodosPago.AnyAsync(mp => mp.Id == solicitud.IdMetodosPago);
            if (!metodoPagoExiste) return BadRequest($"Metodo de pago ID {solicitud.IdMetodosPago} no existe.");

            var nuevaVenta = new Venta
            {
                IdUsuarios = solicitud.IdUsuarios,
                IdMetodosPago = solicitud.IdMetodosPago,
                Fecha = DateTime.Now,
                DireccionEnvio = solicitud.DireccionEnvio,
                EstadoPedido = string.IsNullOrWhiteSpace(solicitud.EstadoPedido) ? "Pendiente" : solicitud.EstadoPedido
            };

            foreach (var item in solicitud.Items)
            {
                var productoEnDb = await _context.Productos.FindAsync(item.ProductoId);

                if (productoEnDb == null) return BadRequest($"Producto ID {item.ProductoId} no existe.");
                if (item.Cantidad <= 0) return BadRequest("La cantidad debe ser mayor a 0.");
                if (productoEnDb.Stock < item.Cantidad) return BadRequest($"Stock insuficiente para {productoEnDb.Nombre}.");

                productoEnDb.Stock -= item.Cantidad;

                var detalle = new DetalleVenta
                {
                    ProductoId = item.ProductoId,
                    Cantidad = item.Cantidad,
                    PrecioUnitario = item.PrecioUnitario
                };
                nuevaVenta.Detalles.Add(detalle);
            }

            nuevaVenta.MontoTotal = nuevaVenta.Detalles.Sum(d => d.Cantidad * d.PrecioUnitario);
            _context.Ventas.Add(nuevaVenta);
            await _context.SaveChangesAsync();

            return Ok(new { mensaje = "Venta registrada", idVenta = nuevaVenta.Id });
        }

        // PUT: api/Ventas/{id}/estado (Para el Administrador Logístico)
        [HttpPut("{id}/estado")]
        public async Task<IActionResult> ActualizarEstado(int id, [FromBody] EstadoDto dto)
        {
            var venta = await _context.Ventas.FindAsync(id);
            if (venta == null) return NotFound("Venta no encontrada");

            venta.EstadoPedido = dto.NuevoEstado;
            await _context.SaveChangesAsync();

            return Ok(new { mensaje = $"Estado actualizado a {dto.NuevoEstado}" });
        }
    }

    // --- DTOs (Objetos de Transferencia de Datos) ---

    public class SolicitudVenta
    {
        public int IdUsuarios { get; set; }
        public int IdMetodosPago { get; set; }
        public string DireccionEnvio { get; set; } = string.Empty;
        public string EstadoPedido { get; set; } = "Pendiente";
        public List<ItemVenta> Items { get; set; } = new List<ItemVenta>();
    }

    public class ItemVenta
    {
        public int ProductoId { get; set; }
        public int Cantidad { get; set; }
        public float PrecioUnitario { get; set; }
    }

    public class EstadoDto 
    {
        public string NuevoEstado { get; set; } = string.Empty;
    }
}