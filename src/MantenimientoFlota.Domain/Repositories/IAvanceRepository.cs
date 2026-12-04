using MantenimientoFlota.Domain.Entities;
using MantenimientoFlota.Domain.DTO.Avance2;
namespace MantenimientoFlota.Domain.Repositories;

public interface IAvanceRepository
{
    Task<T> TransaccionAsync<T>(Func<Task<T>> operacion);
    Task<Activo?> ActivoAsync(int id);
    Task<List<Activo>> ActivosAsync();
    Task<bool> TieneLecturasAsync(int id);
    Task<bool> PreventivoAbiertoAsync(int id);
    Task<List<LecturaActivo>> LecturasAsync(int id);
    Task<List<RepuestoProveedor>> ProveedoresAsync(int id);
    Task<Repuesto?> RepuestoAsync(int id);
    Task<List<Tecnico>> ElegiblesAsync(int especialidad, int ordenId);
    Task<List<EstadoCantidadDto>> ConteosAsync(DateTime? desde, DateTime? hasta);
    Task<List<StockResumenDto>> StockBajoAsync();
    Task<ComparacionCostosDto> CompararAsync(int ordenId, string tipo, string prioridad);
    void Agregar<T>(T entidad) where T : class;
}
