using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ZapateriaJoselito.Backend.Models
{
    [Table("categorias")]
    public class Categoria
    {
        [Key]
        [Column("id_categorias")]
        public int Id { get; set; }

        [Required]
        [Column("nombre")]
        public string Nombre { get; set; } = string.Empty;

        [Column("descripcion")]
        public string? Descripcion { get; set; }

        public List<Producto> Productos { get; set; } = new();
    }
}
