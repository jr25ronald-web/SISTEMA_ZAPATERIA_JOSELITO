using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZapateriaJoselito.Backend.Data;
using ZapateriaJoselito.Backend.Models;

namespace ZapateriaJoselito.Backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MetodosPagoController : ControllerBase
    {
        private readonly AppDbContext _context;

        public MetodosPagoController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<MetodoPago>>> GetMetodosPago()
        {
            return await _context.MetodosPago
                .AsNoTracking()
                .OrderBy(mp => mp.Id)
                .ToListAsync();
        }
    }
}
