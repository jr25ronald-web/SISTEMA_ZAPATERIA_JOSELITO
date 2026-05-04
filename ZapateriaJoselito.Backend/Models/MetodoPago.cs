using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ZapateriaJoselito.Backend.Models
{
    [Table("metodos_pago")]
    public class MetodoPago
    {
        [Key]
        [Column("id_metodos_pago")]
        public int Id { get; set; }

        [Required]
        [Column("nombre")]
        public string Nombre { get; set; } = string.Empty;

        public List<Venta> Ventas { get; set; } = new();
    }
}
