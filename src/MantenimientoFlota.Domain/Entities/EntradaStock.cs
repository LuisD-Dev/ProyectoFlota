namespace MantenimientoFlota.Domain.Entities;

public sealed class EntradaStock
{
    public int Id { get; set; }
    public int RepuestoId { get; set; }
    public Repuesto Repuesto { get; set; } = null!;
    public decimal Cantidad { get; set; }
    public string Observacion { get; set; } = "";
    public DateTime FechaUtc { get; set; }
    public int UsuarioId { get; set; }
    public Usuario Usuario { get; set; } = null!;
}
