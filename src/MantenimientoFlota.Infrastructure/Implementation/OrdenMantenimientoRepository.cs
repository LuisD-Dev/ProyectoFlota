using MantenimientoFlota.Domain.Repositories;
using MantenimientoFlota.Domain.Entities;
using MantenimientoFlota.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace MantenimientoFlota.Infrastructure.Implementation;

public sealed class OrdenMantenimientoRepository : IOrdenMantenimientoRepository
{
    private readonly AppDbContext _context;

    public OrdenMantenimientoRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<OrdenMantenimiento>> GetAllAsync(
        int? activoId = null, int? usuarioSolicitanteId = null)
    {
        IQueryable<OrdenMantenimiento> query = _context.OrdenesMantenimiento
            .AsNoTracking();

        if (activoId.HasValue)
        {
            query = query.Where(orden => orden.ActivoId == activoId.Value);
        }

        if (usuarioSolicitanteId.HasValue)
        {
            query = query.Where(orden => orden.UsuarioSolicitanteId == usuarioSolicitanteId.Value);
        }

        return await query.Include(orden => orden.Activo)
            .OrderByDescending(orden => orden.FechaSolicitud)
            .ThenByDescending(orden => orden.Id)
            .ToListAsync();
    }

    public async Task<OrdenMantenimiento?> GetByIdAsync(int id)
    {
        IQueryable<OrdenMantenimiento> query = _context.OrdenesMantenimiento
            .AsNoTracking()
            .Where(orden => orden.Id == id);

        return await query.Include(orden => orden.Activo).FirstOrDefaultAsync();
    }

    public async Task<OrdenMantenimiento?> GetDetalleByIdAsync(int id)
    {
        return await _context.OrdenesMantenimiento
            .AsNoTracking()
            .AsSingleQuery()
            .Include(entidad => entidad.Activo)
            .ThenInclude(activo => activo.CategoriaActivo)
            .FirstOrDefaultAsync(entidad => entidad.Id == id);
    }

    public async Task<OrdenMantenimiento> AddAsync(
        OrdenMantenimiento ordenMantenimiento)
    {
        await _context.OrdenesMantenimiento.AddAsync(ordenMantenimiento);
        if (ordenMantenimiento.UsuarioSolicitanteId is int usuarioId)
            _context.Add(new HistorialEstado
            {
                OrdenMantenimiento = ordenMantenimiento,
                EstadoAnterior = null,
                EstadoNuevo = ordenMantenimiento.EstadoActual,
                FechaUtc = DateTime.UtcNow,
                UsuarioId = usuarioId,
                Observacion = "Solicitud registrada."
            });
        await _context.SaveChangesAsync();

        return ordenMantenimiento;
    }

    public async Task<bool> ActivoExistsAsync(int activoId)
    {
        return await _context.Activos
            .AsNoTracking()
            .Where(activo => activo.Id == activoId)
            .AnyAsync();
    }
    public Task<Activo?> GetActivoAsync(int id) => _context.Activos.AsNoTracking().SingleOrDefaultAsync(x => x.Id == id);
    public async Task<(IReadOnlyList<OrdenMantenimiento> Items, int Total)> SearchAsync(MantenimientoFlota.Domain.DTO.OrdenMantenimiento.BuscarOrdenesDto c, int? solicitanteId)
    {
        var q = _context.OrdenesMantenimiento.AsNoTracking().Where(x => (!solicitanteId.HasValue || x.UsuarioSolicitanteId == solicitanteId) && (!c.Estado.HasValue || x.EstadoActual == c.Estado) && (!c.ActivoId.HasValue || x.ActivoId == c.ActivoId) && (c.Tipo == null || x.TipoMantenimiento == c.Tipo) && (c.Prioridad == null || x.Prioridad == c.Prioridad));
        var total = await q.CountAsync();
        var items = await q.Include(x => x.Activo).OrderByDescending(x => x.FechaSolicitud).ThenByDescending(x => x.Id).Skip((c.PageNumber - 1) * c.PageSize).Take(c.PageSize).ToListAsync();
        return (items, total);
    }
    public Task<DateTime?> UltimoCambioAsync(int id) => _context.Set<HistorialEstado>().Where(x => x.OrdenMantenimientoId == id).Select(x => (DateTime?)x.FechaUtc).MaxAsync();

}
