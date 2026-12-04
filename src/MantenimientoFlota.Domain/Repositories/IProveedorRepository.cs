using MantenimientoFlota.Domain.Entities;

namespace MantenimientoFlota.Domain.Repositories;

public interface IProveedorRepository
{
    Task<IEnumerable<Proveedor>> GetAllAsync();

    Task<Proveedor?> GetForUpdateAsync(int id);

    Task<Proveedor?> GetByIdAsync(int id);

    Task<Proveedor?> GetDetalleByIdAsync(int id);

    Task<Proveedor> AddAsync(Proveedor proveedor);

    Task UpdateAsync(Proveedor proveedor);

    Task DeleteAsync(Proveedor proveedor);

    Task<bool> HasAssociatedPartsAsync(int proveedorId);
}
