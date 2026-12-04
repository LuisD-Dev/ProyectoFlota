using MantenimientoFlota.Application.Interfaces;
using MantenimientoFlota.Domain.DTO.Repuesto;
namespace MantenimientoFlota.Api.Notifications;
/// <summary>Perfil del proyecto sin notificaciones en tiempo real (rúbrica H18).</summary>
public sealed class StockBajoNotifierDeshabilitado : IStockBajoNotifier
{
    public Task PublicarAsync(StockBajoDto alerta, CancellationToken cancellationToken = default) => Task.CompletedTask;
}
