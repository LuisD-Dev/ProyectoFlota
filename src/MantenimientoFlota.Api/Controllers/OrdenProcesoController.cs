using MantenimientoFlota.Api.Authorization;
using MantenimientoFlota.Api.Common;
using MantenimientoFlota.Application.Interfaces;
using MantenimientoFlota.Domain.DTO.OrdenMantenimiento;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace MantenimientoFlota.Api.Controllers;

[ApiController]
[ProducesResponseType(typeof(MantenimientoFlota.Api.Contracts.ApiErrorResponse), 400)]
[ProducesResponseType(typeof(MantenimientoFlota.Api.Contracts.ApiErrorResponse), 401)]
[ProducesResponseType(typeof(MantenimientoFlota.Api.Contracts.ApiErrorResponse), 403)]
[ProducesResponseType(typeof(MantenimientoFlota.Api.Contracts.ApiErrorResponse), 404)]
[ProducesResponseType(typeof(MantenimientoFlota.Api.Contracts.ApiErrorResponse), 409)]

[Route("api/OrdenMantenimiento/{id:int}")]
public sealed class OrdenProcesoController(IOrdenProcesoService service) : ControllerBase
{
    /// <summary>Cambiar estado validando transición, rol, stock e historial.</summary>
    [ProducesResponseType(typeof(MantenimientoFlota.Domain.DTO.PatternResult.Result<object>), 200)]
    [HttpPatch("estado")]
    [Authorize(Policy = AuthorizationPolicies.AdministradorOCoordinador)]
    public async Task<IActionResult> CambiarEstadoAsync(int id, CambiarEstadoOrdenDto dto) =>
        this.FromResult(await service.CambiarEstadoAsync(id, dto));

    /// <summary>Registrar un lote de consumos; si falta stock, todo el lote queda pendiente.</summary>
    [ProducesResponseType(typeof(MantenimientoFlota.Domain.DTO.PatternResult.Result<object>), 200)]
    [HttpPost("repuestos")]
    [Authorize(Policy = AuthorizationPolicies.AdministradorOCoordinador)]
    public async Task<IActionResult> RegistrarRepuestosAsync(int id, RegistrarRepuestosDto dto) =>
        this.FromResult(await service.RegistrarRepuestosAsync(id, dto));

    /// <summary>Asignar técnico disponible de la especialidad y fijar su tarifa.</summary>
    [ProducesResponseType(typeof(MantenimientoFlota.Domain.DTO.PatternResult.Result<object>), 200)]
    [HttpPost("tecnicos")]
    [Authorize(Policy = AuthorizationPolicies.AdministradorOCoordinador)]
    public async Task<IActionResult> AsignarTecnicoAsync(int id, AsignarTecnicoDto dto) =>
        this.FromResult(await service.AsignarTecnicoAsync(id, dto));

    /// <summary>Consultar líneas, subtotales, stock disponible y faltantes.</summary>
    [ProducesResponseType(typeof(MantenimientoFlota.Domain.DTO.PatternResult.Result<IReadOnlyList<RepuestoOrdenDto>>), 200)]
    [HttpGet("repuestos")]
    [Authorize(Policy = AuthorizationPolicies.TodosLosRoles)]
    public async Task<IActionResult> GetRepuestosAsync(int id) => this.FromResult(await service.GetRepuestosAsync(id));

    /// <summary>Consultar técnicos, especialidad, horas y tarifas fijadas.</summary>
    [ProducesResponseType(typeof(MantenimientoFlota.Domain.DTO.PatternResult.Result<IReadOnlyList<TecnicoOrdenDto>>), 200)]
    [HttpGet("tecnicos")]
    [Authorize(Policy = AuthorizationPolicies.TodosLosRoles)]
    public async Task<IActionResult> GetTecnicosAsync(int id) => this.FromResult(await service.GetTecnicosAsync(id));

    /// <summary>Consultar el historial de la orden; se recomienda la variante paginada.</summary>
    [ProducesResponseType(typeof(MantenimientoFlota.Domain.DTO.PatternResult.Result<IReadOnlyList<HistorialEstadoDto>>), 200)]
    [HttpGet("historial")]
    [Authorize(Policy = AuthorizationPolicies.TodosLosRoles)]
    public async Task<IActionResult> GetHistorialAsync(int id) => this.FromResult(await service.GetHistorialAsync(id));

    /// <summary>Consultar cambios del activo relacionados con las órdenes permitidas.</summary>
    [ProducesResponseType(typeof(MantenimientoFlota.Domain.DTO.PatternResult.Result<IReadOnlyList<HistorialEstadoDto>>), 200)]
    [HttpGet("/api/Activo/{id:int}/historial")]
    [Authorize(Policy = AuthorizationPolicies.TodosLosRoles)]
    public async Task<IActionResult> GetHistorialActivoAsync(int id) => this.FromResult(await service.GetHistorialActivoAsync(id));
    /// <summary>Historial de orden paginado, más reciente primero.</summary>
    [HttpGet("historial/paginado"), Authorize(Policy = AuthorizationPolicies.TodosLosRoles), ProducesResponseType(typeof(MantenimientoFlota.Domain.DTO.PatternResult.Result<IReadOnlyList<HistorialEstadoDto>>), 200)]
    public async Task<IActionResult> HistorialPagina(int id, int pageNumber = 1, int pageSize = 10) => this.FromResult(await service.HistorialPaginadoAsync(id, false, pageNumber, pageSize));
    /// <summary>Historial del activo; Solicitante solo consulta eventos relacionados con sus órdenes.</summary>
    [HttpGet("/api/Activo/{id:int}/historial/paginado"), Authorize(Policy = AuthorizationPolicies.TodosLosRoles), ProducesResponseType(typeof(MantenimientoFlota.Domain.DTO.PatternResult.Result<IReadOnlyList<HistorialEstadoDto>>), 200)]
    public async Task<IActionResult> ActivoHistorialPagina(int id, int pageNumber = 1, int pageSize = 10) => this.FromResult(await service.HistorialPaginadoAsync(id, true, pageNumber, pageSize));

}
