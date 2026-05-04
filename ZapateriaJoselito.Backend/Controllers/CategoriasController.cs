using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZapateriaJoselito.Backend.Data;
using ZapateriaJoselito.Backend.Models;

namespace ZapateriaJoselito.Backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CategoriasController : ControllerBase
    {
        private readonly AppDbContext _context;

        public CategoriasController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Categoria>>> GetCategorias()
        {
            return await _context.Categorias
                .AsNoTracking()
                .OrderBy(c => c.Id)
                .ToListAsync();
        }
    }
}
