using System.Data;
using MantenimientoFlota.Domain.Entities;
using MantenimientoFlota.Infrastructure.Data;
using MantenimientoFlota.Domain.Repositories;
using Microsoft.EntityFrameworkCore;
namespace MantenimientoFlota.Infrastructure.Implementation;

public sealed class OrdenProcesoRepository(AppDbContext context) : IOrdenProcesoRepository
{
    // Todos los pasos del servicio usan el mismo DbContext y una sola transacción.
    // Serializable evita aprobar consumos simultáneos sobre el mismo stock.
    public async Task<T> EjecutarAsync<T>(Func<Task<T>> operacion)
    {
        var strategy = new SqlServerRetryingExecutionStrategy(context, 3, TimeSpan.FromSeconds(1), [1205]);
        return await strategy.ExecuteAsync(async () =>
        {
            context.ChangeTracker.Clear();
            await using var transaction = await context.Database.BeginTransactionAsync(IsolationLevel.Serializable);
            var result = await operacion();
            await context.SaveChangesAsync();
            await transaction.CommitAsync();
            return result;
            // Si cualquier paso falla, Dispose revierte toda la transacción.
        });
    }

    public Task<OrdenMantenimiento?> GetForUpdateAsync(int id) =>
        context.OrdenesMantenimiento.Include(x => x.Activo).SingleOrDefaultAsync(x => x.Id == id);
    public Task<Especialidad?> GetEspecialidadAsync(int id) => context.Especialidades.SingleOrDefaultAsync(x => x.Id == id);
    public Task<Tecnico?> GetTecnicoAsync(int id) => context.Tecnicos.SingleOrDefaultAsync(x => x.Id == id);
    public Task<bool> TieneEspecialidadAsync(int tecnicoId, int especialidadId) =>
        context.TecnicoEspecialidades.AnyAsync(x => x.TecnicoId == tecnicoId && x.EspecialidadId == especialidadId);
    public Task<bool> TieneOtraOrdenEnEjecucionAsync(int activoId, int excluirId) =>
        context.OrdenesMantenimiento.AnyAsync(x => x.ActivoId == activoId && x.Id != excluirId &&
            (x.EstadoActual == 4 || x.EstadoActual == 5));
    public Task<Repuesto?> GetRepuestoAsync(int id) => context.Repuestos.SingleOrDefaultAsync(x => x.Id == id);
    public async Task<decimal?> GetPrecioAsync(int repuestoId)
    {
        var lista = await context.RepuestoProveedores.AsNoTracking().Include(x => x.Proveedor).Where(x => x.RepuestoId == repuestoId).ToListAsync();
        if (lista.Count == 0) return null;
        return MantenimientoFlota.Domain.Constants.ScoringProveedores.Scoring(lista).First().Precio;
    }
    public Task<List<RepuestoOrden>> GetRepuestosAsync(int ordenId) =>
        context.Set<RepuestoOrden>().Include(x => x.Repuesto).Where(x => x.OrdenMantenimientoId == ordenId).OrderBy(x => x.Id).ToListAsync();
    public Task<List<TecnicoOrden>> GetTecnicosAsync(int ordenId) =>
        context.Set<TecnicoOrden>().Include(x => x.Tecnico).Where(x => x.OrdenMantenimientoId == ordenId).OrderBy(x => x.TecnicoId).ToListAsync();
    public Task<List<HistorialEstado>> GetHistorialAsync(int? ordenId, int? activoId, int? usuarioSolicitanteId) =>
        context.Set<HistorialEstado>().AsNoTracking().Include(x => x.Usuario).Include(x => x.OrdenOrigen).Where(x =>
            (ordenId != null && x.OrdenMantenimientoId == ordenId) ||
            (activoId != null && x.ActivoId == activoId && (usuarioSolicitanteId == null || x.OrdenOrigen != null && x.OrdenOrigen.UsuarioSolicitanteId == usuarioSolicitanteId)))
            .OrderByDescending(x => x.FechaUtc).ThenByDescending(x => x.Id).ToListAsync();
    public void Agregar(HistorialEstado historial) => context.Add(historial);
    public void Agregar(RepuestoOrden repuesto) => context.Add(repuesto);
    public void Agregar(TecnicoOrden tecnico) => context.Add(tecnico);
    public async Task<(List<HistorialEstado> Items, int Total)> HistorialPaginadoAsync(int? ordenId, int? activoId, int? solicitanteId, int page, int size)
    {
        var q = context.Set<HistorialEstado>().AsNoTracking().Where(x => (ordenId != null && x.OrdenMantenimientoId == ordenId) || (activoId != null && x.ActivoId == activoId && (solicitanteId == null || x.OrdenOrigen != null && x.OrdenOrigen.UsuarioSolicitanteId == solicitanteId)));
        var total = await q.CountAsync();
        var items = await q.Include(x => x.Usuario).Include(x => x.OrdenOrigen).OrderByDescending(x => x.FechaUtc).ThenByDescending(x => x.Id).Skip((page - 1) * size).Take(size).ToListAsync();
        return (items, total);
    }

}
