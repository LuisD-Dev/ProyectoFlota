using System.ComponentModel.DataAnnotations;
using MantenimientoFlota.Domain.DTO.Consultas;
namespace MantenimientoFlota.Domain.DTO.OrdenMantenimiento;

public sealed class BuscarOrdenesDto : ConsultaPaginadaDto
{
    [Range(0, 7)] public int? Estado { get; set; }
    [Range(1, int.MaxValue)] public int? ActivoId { get; set; }
    [MaxLength(100)] public string? Tipo { get; set; }
    [MaxLength(50)] public string? Prioridad { get; set; }
}
