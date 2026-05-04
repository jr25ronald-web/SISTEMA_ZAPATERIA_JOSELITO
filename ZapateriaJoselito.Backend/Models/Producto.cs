using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ZapateriaJoselito.Backend.Models
{
    [Table("productos")]
    public class Producto
    {
        [Key]
        [Column("id_productos")]
        public int Id { get; set; }

        [Column("id_categorias")]
        public int IdCategorias { get; set; }

        [Required]
        [MaxLength(100)]
        [Column("nombre")]
        public string Nombre { get; set; } = string.Empty;

        [MaxLength(255)]
        [Column("descripcion")]
        public string? Descripcion { get; set; }

        [Column("precio")]
        public float Precio { get; set; }

        [Column("stock")]
        public int Stock { get; set; }

        [Column("talla")]
        public string? Talla { get; set; }

        [Column("marca")]
        public string? Marca { get; set; }

        [Column("color")]
        public string? Color { get; set; }

        [Column("material")]
        public string? Material { get; set; }

        [Column("genero")]
        public string? Genero { get; set; }

        [Column("imagenUrl")]
        public string? ImagenUrl { get; set; }

        [Column("activo")]
        public bool Activo { get; set; } = true;

        [ForeignKey(nameof(IdCategorias))]
        public Categoria? Categoria { get; set; }

        public List<DetalleVenta> DetallesVenta { get; set; } = new();
    }
}