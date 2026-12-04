using MantenimientoFlota.Domain.Entities;

namespace MantenimientoFlota.Domain.Repositories;

public interface IOrdenMantenimientoRepository
{
    Task<IReadOnlyList<OrdenMantenimiento>> GetAllAsync(
        int? activoId = null, int? usuarioSolicitanteId = null);

    Task<OrdenMantenimiento?> GetByIdAsync(int id);

    Task<OrdenMantenimiento?> GetDetalleByIdAsync(int id);

    Task<OrdenMantenimiento> AddAsync(
        OrdenMantenimiento ordenMantenimiento);

    Task<bool> ActivoExistsAsync(int activoId);
    Task<Activo?> GetActivoAsync(int id);
    Task<(IReadOnlyList<OrdenMantenimiento> Items, int Total)> SearchAsync(MantenimientoFlota.Domain.DTO.OrdenMantenimiento.BuscarOrdenesDto consulta, int? solicitanteId);
    Task<DateTime?> UltimoCambioAsync(int id);

}
