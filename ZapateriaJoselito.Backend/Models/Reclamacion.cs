using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ZapateriaJoselito.Backend.Models
{
    [Table("reclamaciones")]
    public class Reclamacion
    {
        [Key]
        [Column("id_reclamaciones")]
        public int Id { get; set; }

        [Column("id_usuarios")]
        public int IdUsuarios { get; set; }

        [Column("fecha_registro")]
        public DateTime FechaRegistro { get; set; }

        [Required]
        [Column("detalle_incidente")]
        public string DetalleIncidente { get; set; } = string.Empty;

        [Required]
        [Column("estado")]
        public string Estado { get; set; } = string.Empty;

        [ForeignKey(nameof(IdUsuarios))]
        public Usuario? Usuario { get; set; }
    }
}
