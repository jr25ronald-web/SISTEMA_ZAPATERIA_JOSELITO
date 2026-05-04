using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZapateriaJoselito.Backend.Data;
using ZapateriaJoselito.Backend.Models;
using BCrypt.Net; // Importamos la librería de seguridad

namespace ZapateriaJoselito.Backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AuthController(AppDbContext context)
        {
            _context = context;
        }

        // POST: api/Auth/Registrar
        [HttpPost("Registrar")]
        public async Task<ActionResult<Usuario>> Registrar(Usuario usuario)
        {
            // 1. Validar si el correo ya existe
            var existe = await _context.Usuarios.AnyAsync(u => u.Email == usuario.Email);
            if (existe) return BadRequest("El correo ya está registrado.");

            // 2. ENCRIPTAR LA CONTRASEÑA (HASHING)
            // Esto convierte "1234" en algo como "$2a$11$Z9..."
            usuario.Password = BCrypt.Net.BCrypt.HashPassword(usuario.Password);

            // 3. Asignar rol por defecto
            usuario.Rol = "Cliente"; 

            _context.Usuarios.Add(usuario);
            await _context.SaveChangesAsync();

            return Ok(new { mensaje = "Usuario registrado con seguridad exitosa" });
        }

        // POST: api/Auth/Login
        [HttpPost("Login")]
        public async Task<ActionResult> Login([FromBody] LoginDto login)
        {
            // 1. Buscar usuario por correo
            var usuario = await _context.Usuarios
                .FirstOrDefaultAsync(u => u.Email == login.Email);

            if (usuario == null)
            {
                return Unauthorized("Correo o contraseña incorrectos.");
            }

            // 2. Compatibilidad con cuentas antiguas en texto plano:
            // si no es hash bcrypt, permitimos login por igualdad y migramos a hash.
            bool credencialesValidas;
            if (usuario.Password.StartsWith("$2"))
            {
                credencialesValidas = BCrypt.Net.BCrypt.Verify(login.Password, usuario.Password);
            }
            else
            {
                credencialesValidas = usuario.Password == login.Password;
                if (credencialesValidas)
                {
                    usuario.Password = BCrypt.Net.BCrypt.HashPassword(login.Password);
                    await _context.SaveChangesAsync();
                }
            }

            if (!credencialesValidas)
            {
                return Unauthorized("Correo o contraseña incorrectos.");
            }

            // 3. Login exitoso (rol normalizado para el frontend)
            return Ok(new { 
                id = usuario.Id,
                nombre = usuario.Nombre, 
                email = usuario.Email, 
                rol = NormalizarRolRespuesta(usuario.Rol)
            });
        }

        /// <summary>
        /// Unifica variantes de rol de BD (admin, Administrador, Admin) para que el front reconozca el panel.
        /// </summary>
        private static string NormalizarRolRespuesta(string? rolBd)
        {
            if (string.IsNullOrWhiteSpace(rolBd)) return "Cliente";
            var r = rolBd.Trim();
            if (r.Equals("Admin", StringComparison.OrdinalIgnoreCase)) return "Admin";
            if (r.Equals("Administrador", StringComparison.OrdinalIgnoreCase)) return "Admin";
            if (r.Equals("Cliente", StringComparison.OrdinalIgnoreCase)) return "Cliente";
            return r;
        }
    }

    public class LoginDto
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }
}