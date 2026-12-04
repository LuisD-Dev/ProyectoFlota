namespace MantenimientoFlota.Domain.Entities;

public sealed class LecturaActivo
{
    public int Id { get; set; }
    public int ActivoId { get; set; }
    public Activo Activo { get; set; } = null!;
    public int Kilometraje { get; set; }
    public DateTime FechaUtc { get; set; }
    public int UsuarioId { get; set; }
    public Usuario Usuario { get; set; } = null!;
}
