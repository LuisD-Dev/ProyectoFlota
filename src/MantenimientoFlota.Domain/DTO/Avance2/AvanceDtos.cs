using System.ComponentModel.DataAnnotations;
namespace MantenimientoFlota.Domain.DTO.Avance2;

public sealed class LecturaRequest
{
    [Required, Range(0, int.MaxValue)] public int? Kilometraje { get; set; }
}
public sealed class EntradaStockRequest
{
    [Required, Range(typeof(decimal), "0.01", "9999999999999999.99", ParseLimitsInInvariantCulture = true)] public decimal? Cantidad { get; set; }
    [Required, MaxLength(500), RegularExpression(@"^[^<>]*$")] public string Observacion { get; set; } = "";
}
public sealed class ReglaPreventivoRequest
{
    [Range(1, int.MaxValue)] public int? IntervaloKm { get; set; }
    [Range(typeof(decimal), "1", "99", ParseLimitsInInvariantCulture = true)] public decimal? UmbralAviso { get; set; }
}
public sealed record PreventivoDto(int ActivoId, string Codigo, string Nombre, int Kilometraje,
    int BaseKm, int IntervaloKm, decimal UmbralAviso, decimal PorcentajeUso, int KmRestantes,
    string EstadoPreventivo, bool PuedeGenerar, string? Bloqueo);
public sealed record ProveedorScoreDto(int ProveedorId, string Nombre, decimal Precio, int Dias,
    decimal PuntajePrecio, decimal PuntajePlazo, decimal PuntajeTotal, bool Recomendado);
public sealed record EstadoCantidadDto(int Estado, int Cantidad);
public sealed record StockResumenDto(int Id, string Codigo, string Nombre, decimal StockActual,
    decimal StockMinimo, decimal Faltante);
public sealed class DashboardDto
{
    public List<EstadoCantidadDto> OrdenesPorEstado { get; set; } = [];
    public List<PreventivoDto> Preventivos { get; set; } = [];
    public List<StockResumenDto> StockBajo { get; set; } = [];
    public Dictionary<int, ProveedorScoreDto?> ProveedoresRecomendados { get; set; } = [];
}
public sealed record AccionOrdenDto(int Estado, string Titulo);
public sealed record TotalesOrdenDto(decimal Horas, decimal ManoObra, decimal Repuestos, decimal Total);
public sealed record ComparacionCostosDto(int Cantidad, decimal Promedio);
public sealed class ReporteCostosDto
{
    public int OrdenId { get; set; }
    public string Codigo { get; set; } = "";
    public string Activo { get; set; } = "";
    public string Tipo { get; set; } = "";
    public string Prioridad { get; set; } = "";
    public DateTime FechaSolicitud { get; set; }
    public DateTime? FechaCierre { get; set; }
    public bool Definitivo { get; set; }
    public TotalesOrdenDto Totales { get; set; } = new(0, 0, 0, 0);
    public List<LineaCostoDto> Lineas { get; set; } = [];
    public decimal PorcentajeRepuestos { get; set; }
    public decimal PorcentajeManoObra { get; set; }
    public int MuestraComparacion { get; set; }
    public decimal? PromedioComparable { get; set; }
    public decimal? Diferencia { get; set; }
    public decimal? LimiteInferior { get; set; }
    public decimal? LimiteSuperior { get; set; }
    public string Banda { get; set; } = "Sin comparación";
}
public sealed record LineaCostoDto(string Tipo, string Nombre, decimal Cantidad, decimal Unitario, decimal Subtotal, bool Pendiente);
