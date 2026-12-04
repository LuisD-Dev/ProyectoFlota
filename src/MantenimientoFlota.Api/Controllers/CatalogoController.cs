using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using MantenimientoFlota.Api.Authorization;
using MantenimientoFlota.Domain.DTO.PatternResult;
namespace MantenimientoFlota.Api.Controllers;

[ApiController, Route("api/Catalogos"), Authorize(Policy = AuthorizationPolicies.TodosLosRoles)]
[ProducesResponseType(typeof(MantenimientoFlota.Api.Contracts.ApiErrorResponse), 400)]
[ProducesResponseType(typeof(MantenimientoFlota.Api.Contracts.ApiErrorResponse), 401)]
[ProducesResponseType(typeof(MantenimientoFlota.Api.Contracts.ApiErrorResponse), 403)]
[ProducesResponseType(typeof(MantenimientoFlota.Api.Contracts.ApiErrorResponse), 404)]
[ProducesResponseType(typeof(MantenimientoFlota.Api.Contracts.ApiErrorResponse), 409)]
public sealed class CatalogoController(IConfiguration configuration) : ControllerBase
{
    /// <summary>Catálogos de tipos, prioridades y estados para filtros y formularios.</summary>
    [HttpGet("ordenes"), ProducesResponseType(200), ProducesResponseType(401), ProducesResponseType(403)]
    public IActionResult Ordenes() => Ok(Result<object>.Success(new
    {
        Tipos = new[] { "Preventivo", "Correctivo", "Emergencia" },
        Prioridades = new[] { "Baja", "Media", "Alta", "Crítica" },
        Estados = new[] { "Solicitada", "Diagnosticada", "Aprobada", "Rechazada", "En ejecución", "En espera de repuesto", "Completada", "Cancelada" }
    }));
    /// <summary>Opciones habilitadas para la entrega del proyecto o la demo de investigación.</summary>
    [HttpGet("configuracion"), ProducesResponseType(200)]
    public IActionResult Configuracion() => Ok(Result<object>.Success(new { SignalRInvestigacion = configuration.GetValue<bool>("Research:SignalR:Enabled") }));
}
