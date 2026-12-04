using MantenimientoFlota.Domain.DTO.Avance2;
using MantenimientoFlota.Domain.Entities;
namespace MantenimientoFlota.Domain.Constants;

public static class ScoringProveedores
{
    private static decimal Redondear(decimal n) => decimal.Round(n, 2, MidpointRounding.AwayFromZero);
    public static List<ProveedorScoreDto> Scoring(List<RepuestoProveedor> proveedores)
    {
        if (proveedores.Count == 0) return [];
        var minPrecio = proveedores.Min(x => x.PrecioOfrecido); var maxPrecio = proveedores.Max(x => x.PrecioOfrecido);
        var minDias = proveedores.Min(x => x.TiempoEntregaDias); var maxDias = proveedores.Max(x => x.TiempoEntregaDias);
        decimal Normalizar(decimal n, decimal min, decimal max) => max == min ? 100m : (max - n) * 100m / (max - min);
        var ranking = proveedores.Select(x =>
        {
            var p = Normalizar(x.PrecioOfrecido, minPrecio, maxPrecio); var t = Normalizar(x.TiempoEntregaDias, minDias, maxDias);
            return new ProveedorScoreDto(x.ProveedorId, x.Proveedor.Nombre, x.PrecioOfrecido, x.TiempoEntregaDias,
                Redondear(p), Redondear(t), Redondear(p * .7m + t * .3m), false);
        }).OrderByDescending(x => x.PuntajeTotal).ThenBy(x => x.Precio).ThenBy(x => x.Dias).ThenBy(x => x.ProveedorId).ToList();
        ranking[0] = ranking[0] with { Recomendado = true }; return ranking;
    }
}
