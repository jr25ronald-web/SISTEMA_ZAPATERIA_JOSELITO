using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ZapateriaJoselito.Backend.Models
{
    [Table("usuarios")]
    public class Usuario
    {
        [Key]
        [Column("id_usuarios")]
        public int Id { get; set; }

        [Required]
        [Column("nombre")]
        public string Nombre { get; set; } = string.Empty;

        [Required]
        [Column("email")]
        public string Email { get; set; } = string.Empty;

        [Required]
        [Column("password")]
        public string Password { get; set; } = string.Empty; // En producción real esto se encripta

        [Column("rol")]
        public string Rol { get; set; } = "Cliente"; // Valores: "Cliente" o "Admin"

        public List<Venta> Ventas { get; set; } = new();
        public List<Reclamacion> Reclamaciones { get; set; } = new();
    }
}