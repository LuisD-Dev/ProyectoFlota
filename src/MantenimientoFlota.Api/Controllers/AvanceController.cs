using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MantenimientoFlota.Api.Authorization;
using MantenimientoFlota.Api.Common;
using MantenimientoFlota.Application.Interfaces;
using MantenimientoFlota.Domain.DTO.Avance2;
namespace MantenimientoFlota.Api.Controllers;

/// <summary>Evaluación preventiva, lecturas, inventario y reportes calculados por la API.</summary>
[ApiController, Route("api"), Authorize]
[ProducesResponseType(400), ProducesResponseType(401), ProducesResponseType(403), ProducesResponseType(404), ProducesResponseType(409)]
[ProducesResponseType(typeof(MantenimientoFlota.Api.Contracts.ApiErrorResponse), 400)]
[ProducesResponseType(typeof(MantenimientoFlota.Api.Contracts.ApiErrorResponse), 401)]
[ProducesResponseType(typeof(MantenimientoFlota.Api.Contracts.ApiErrorResponse), 403)]
[ProducesResponseType(typeof(MantenimientoFlota.Api.Contracts.ApiErrorResponse), 404)]
[ProducesResponseType(typeof(MantenimientoFlota.Api.Contracts.ApiErrorResponse), 409)]
public sealed class AvanceController(IAvanceService service) : ControllerBase
{
    /// <summary>Evaluar kilometraje acumulado de los activos operativos.</summary>
    [HttpGet("Preventivo"), ProducesResponseType(typeof(Domain.DTO.PatternResult.Result<List<PreventivoDto>>), 200)]
    public async Task<IActionResult> Evaluar() => this.FromResult(await service.EvaluarAsync());
    /// <summary>Consultar el estado preventivo del activo.</summary>
    [HttpGet("Activo/{id:int}/preventivo"), Authorize(Policy = AuthorizationPolicies.TodosLosRoles), ProducesResponseType(typeof(Domain.DTO.PatternResult.Result<PreventivoDto>), 200)]
    public async Task<IActionResult> Preventivo(int id) => this.FromResult(await service.PreventivoAsync(id));
    /// <summary>Consultar lecturas registradas, con fecha y autor.</summary>
    [HttpGet("Activo/{id:int}/lecturas"), ProducesResponseType(200)]
    public async Task<IActionResult> Lecturas(int id) => this.FromResult(await service.LecturasAsync(id));
    /// <summary>Registrar una lectura no decreciente; fecha y autor asignados en servidor.</summary>
    [HttpPost("Activo/{id:int}/lecturas"), Authorize(Roles = "Administrador"), ProducesResponseType(201)]
    public async Task<IActionResult> Lectura(int id, LecturaRequest dto) => this.FromResult(await service.RegistrarLecturaAsync(id, dto));
    /// <summary>Configurar una excepción a la regla preventiva de la categoría.</summary>
    [HttpPut("Activo/{id:int}/regla-preventiva"), Authorize(Roles = "Administrador"), ProducesResponseType(200)]
    public async Task<IActionResult> Regla(int id, ReglaPreventivoRequest dto) => this.FromResult(await service.ReglaAsync(id, dto));
    /// <summary>Generar una solicitud preventiva; impide duplicados e inactivos.</summary>
    [HttpPost("Preventivo/{id:int}/generar"), Authorize(Roles = "Administrador"), ProducesResponseType(201)]
    public async Task<IActionResult> Generar(int id) => this.FromResult(await service.GenerarAsync(id));
    /// <summary>Comparar proveedores: 70% precio y 30% plazo normalizados; mayor puntaje es mejor.</summary>
    [HttpGet("Repuesto/{id:int}/scoring"), ProducesResponseType(typeof(Domain.DTO.PatternResult.Result<List<ProveedorScoreDto>>), 200)]
    public async Task<IActionResult> Scoring(int id) => this.FromResult(await service.ScoringAsync(id));
    /// <summary>Registrar entrada administrativa de stock con cantidad, motivo y autor.</summary>
    [HttpPost("Repuesto/{id:int}/entradas"), Authorize(Roles = "Administrador"), ProducesResponseType(201)]
    public async Task<IActionResult> Entrada(int id, EntradaStockRequest dto) => this.FromResult(await service.EntradaAsync(id, dto));
    /// <summary>Listar técnicos disponibles con la especialidad requerida y sin asignación duplicada.</summary>
    [HttpGet("OrdenMantenimiento/{id:int}/tecnicos-elegibles"), ProducesResponseType(200)]
    public async Task<IActionResult> Elegibles(int id) => this.FromResult(await service.ElegiblesAsync(id));
    /// <summary>Reporte Familia A: ocho estados, próximos/vencidos y stock con recomendación; filtros de fecha opcionales.</summary>
    [HttpGet("Reportes/dashboard"), Authorize(Roles = "Administrador"), ProducesResponseType(typeof(Domain.DTO.PatternResult.Result<DashboardDto>), 200)]
    public async Task<IActionResult> Dashboard(DateOnly? desde, DateOnly? hasta) => this.FromResult(await service.DashboardAsync(desde, hasta));
    /// <summary>Reporte Familia B: desglose, porcentajes y comparación SQL con completadas del mismo tipo/prioridad.</summary>
    [HttpGet("Reportes/ordenes/{id:int}/costos"), ProducesResponseType(typeof(Domain.DTO.PatternResult.Result<ReporteCostosDto>), 200)]
    public async Task<IActionResult> Costos(int id) => this.FromResult(await service.CostosAsync(id));
}
