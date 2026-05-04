using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZapateriaJoselito.Backend.Data;
using ZapateriaJoselito.Backend.Models;

namespace ZapateriaJoselito.Backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UsuariosController : ControllerBase
    {
        private readonly AppDbContext _context;

        public UsuariosController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<object>>> GetUsuarios()
        {
            var lista = await _context.Usuarios
                .AsNoTracking()
                .OrderBy(u => u.Id)
                .Select(u => new { u.Id, u.Nombre, u.Email, u.Rol })
                .ToListAsync();
            return Ok(lista);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> PutUsuario(int id, [FromBody] UsuarioActualizarDto dto)
        {
            var usuario = await _context.Usuarios.FindAsync(id);
            if (usuario == null) return NotFound();

            var emailOtro = await _context.Usuarios
                .AnyAsync(u => u.Email == dto.Email && u.Id != id);
            if (emailOtro) return BadRequest("El correo ya está en uso por otro usuario.");

            usuario.Nombre = dto.Nombre.Trim();
            usuario.Email = dto.Email.Trim();
            var rol = dto.Rol.Trim();
            if (!rol.Equals("Admin", StringComparison.OrdinalIgnoreCase) &&
                !rol.Equals("Cliente", StringComparison.OrdinalIgnoreCase))
                return BadRequest("Rol inválido. Use Admin o Cliente.");
            usuario.Rol = rol.Equals("Admin", StringComparison.OrdinalIgnoreCase) ? "Admin" : "Cliente";

            if (!string.IsNullOrWhiteSpace(dto.NuevaPassword))
            {
                usuario.Password = BCrypt.Net.BCrypt.HashPassword(dto.NuevaPassword);
            }

            await _context.SaveChangesAsync();
            return NoContent();
        }
    }

    public class UsuarioActualizarDto
    {
        public string Nombre { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Rol { get; set; } = "Cliente";
        /// <summary>Opcional: si viene vacío no se cambia la contraseña.</summary>
        public string? NuevaPassword { get; set; }
    }
}
