using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ZapateriaJoselito.Backend.Models
{
    [Table("ventas")]
    public class Venta
    {
        [Key]
        [Column("id_ventas")]
        public int Id { get; set; }

        [Column("id_usuarios")]
        public int IdUsuarios { get; set; }

        [Column("id_metodos_pago")]
        public int IdMetodosPago { get; set; }

        [Column("fecha")]
        public DateTime Fecha { get; set; } = DateTime.Now;

        [Column("monto_total")]
        public float MontoTotal { get; set; }

        [Required]
        [Column("direccion_envio")]
        public string DireccionEnvio { get; set; } = string.Empty;

        [Required]
        [Column("estado_pedido")]
        public string EstadoPedido { get; set; } = "Pendiente";

        [ForeignKey(nameof(IdUsuarios))]
        public Usuario? Usuario { get; set; }

        [ForeignKey(nameof(IdMetodosPago))]
        public MetodoPago? MetodoPago { get; set; }

        public List<DetalleVenta> Detalles { get; set; } = new();
    }
}