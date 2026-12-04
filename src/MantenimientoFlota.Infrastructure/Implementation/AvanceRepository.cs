using MantenimientoFlota.Domain.Entities;
using MantenimientoFlota.Domain.DTO.Avance2;
using MantenimientoFlota.Infrastructure.Data;
using MantenimientoFlota.Domain.Repositories;
using Microsoft.EntityFrameworkCore;
namespace MantenimientoFlota.Infrastructure.Implementation;

public sealed class AvanceRepository(AppDbContext db, IOrdenProcesoRepository transacciones) : IAvanceRepository
{
    public Task<T> TransaccionAsync<T>(Func<Task<T>> op) => transacciones.EjecutarAsync(op);
    public Task<Activo?> ActivoAsync(int id) => db.Activos.Include(x => x.CategoriaActivo).SingleOrDefaultAsync(x => x.Id == id);
    public Task<List<Activo>> ActivosAsync() => db.Activos.AsNoTracking().Include(x => x.CategoriaActivo).OrderBy(x => x.Codigo).ToListAsync();
    public Task<bool> TieneLecturasAsync(int id) => db.Set<LecturaActivo>().AnyAsync(x => x.ActivoId == id);
    public Task<bool> PreventivoAbiertoAsync(int id) => db.OrdenesMantenimiento.AnyAsync(x => x.ActivoId == id && x.TipoMantenimiento == "Preventivo" && x.EstadoActual != 3 && x.EstadoActual != 6 && x.EstadoActual != 7);
    public Task<List<LecturaActivo>> LecturasAsync(int id) => db.Set<LecturaActivo>().AsNoTracking().Include(x => x.Usuario).Where(x => x.ActivoId == id).OrderByDescending(x => x.FechaUtc).ThenByDescending(x => x.Id).ToListAsync();
    public Task<List<RepuestoProveedor>> ProveedoresAsync(int id) => db.RepuestoProveedores.AsNoTracking().Include(x => x.Proveedor).Where(x => x.RepuestoId == id).ToListAsync();
    public Task<Repuesto?> RepuestoAsync(int id) => db.Repuestos.SingleOrDefaultAsync(x => x.Id == id);
    public Task<List<Tecnico>> ElegiblesAsync(int especialidad, int ordenId) => db.Tecnicos.AsNoTracking().Where(x => x.Disponible && db.TecnicoEspecialidades.Any(t => t.TecnicoId == x.Id && t.EspecialidadId == especialidad) && !db.Set<TecnicoOrden>().Any(t => t.TecnicoId == x.Id && t.OrdenMantenimientoId == ordenId)).OrderBy(x => x.NombreCompleto).ToListAsync();
    public Task<List<EstadoCantidadDto>> ConteosAsync(DateTime? desde, DateTime? hasta) => db.OrdenesMantenimiento.AsNoTracking().Where(x => (!desde.HasValue || x.FechaSolicitud >= desde) && (!hasta.HasValue || x.FechaSolicitud < hasta)).GroupBy(x => x.EstadoActual).Select(g => new EstadoCantidadDto(g.Key, g.Count())).ToListAsync();
    public Task<List<StockResumenDto>> StockBajoAsync() => db.Repuestos.AsNoTracking().Where(x => x.StockActual < x.StockMinimo).OrderBy(x => x.Codigo).Select(x => new StockResumenDto(x.Id, x.Codigo, x.Nombre, x.StockActual, x.StockMinimo, x.StockMinimo - x.StockActual)).ToListAsync();
    public async Task<ComparacionCostosDto> CompararAsync(int id, string tipo, string prioridad) => await db.OrdenesMantenimiento.AsNoTracking().Where(x => x.Id != id && x.EstadoActual == 6 && x.TipoMantenimiento == tipo && x.Prioridad == prioridad).GroupBy(x => 1).Select(g => new ComparacionCostosDto(g.Count(), g.Average(x => x.CostoTotal))).SingleOrDefaultAsync() ?? new(0, 0);
    public void Agregar<T>(T entidad) where T : class => db.Add(entidad);
}
