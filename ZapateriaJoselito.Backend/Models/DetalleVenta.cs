using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ZapateriaJoselito.Backend.Models
{
    [Table("detalles_venta")]
    public class DetalleVenta
    {
        [Key]
        [Column("id_detalles_venta")]
        public int Id { get; set; }

        [Column("id_ventas")]
        public int VentaId { get; set; }

        [ForeignKey(nameof(VentaId))]
        public Venta? Venta { get; set; }

        [Column("id_productos")]
        public int ProductoId { get; set; }

        [ForeignKey(nameof(ProductoId))]
        public Producto? Producto { get; set; }

        [Column("cantidad")]
        public int Cantidad { get; set; }

        [Column("precio_unitario")]
        public float PrecioUnitario { get; set; }
    }
}