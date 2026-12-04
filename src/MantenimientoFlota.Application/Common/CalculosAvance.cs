using MantenimientoFlota.Domain.DTO.Avance2;
using MantenimientoFlota.Domain.Entities;
namespace MantenimientoFlota.Application.Common;

public static class CalculosAvance
{
    public static decimal Redondear(decimal n) => decimal.Round(n, 2, MidpointRounding.AwayFromZero);
    public static PreventivoDto Preventivo(Activo a, bool tieneLecturas, bool tieneOrden)
    {
        var intervalo = a.IntervaloPreventivoKm ?? a.CategoriaActivo.IntervaloMantenimientoKm;
        var umbral = a.UmbralAvisoPreventivo ?? a.CategoriaActivo.UmbralAvisoPreventivo;
        var usado = Math.Max(0L, (long)a.KilometrajeActual - a.KilometrajeBasePreventivo);
        var porcentaje = tieneLecturas && intervalo > 0 ? Redondear(usado * 100m / intervalo) : 0m;
        var estado = !tieneLecturas ? "Sin lecturas" : intervalo <= 0 ? "Sin regla" : porcentaje >= 100 ? "Vencido" : porcentaje >= umbral ? "Próximo" : "Al día";
        var bloqueo = a.Estado != 0 ? "El activo no está operativo." : tieneOrden ? "Ya existe una orden preventiva abierta." : estado is not ("Vencido" or "Próximo") ? "No corresponde generar preventivo." : null;
        return new(a.Id, a.Codigo, a.Nombre, a.KilometrajeActual, a.KilometrajeBasePreventivo,
            intervalo, umbral, porcentaje, (int)Math.Max(0, intervalo - usado), estado, bloqueo is null, bloqueo);
    }
    public static List<ProveedorScoreDto> Scoring(List<RepuestoProveedor> proveedores) => MantenimientoFlota.Domain.Constants.ScoringProveedores.Scoring(proveedores);
}
