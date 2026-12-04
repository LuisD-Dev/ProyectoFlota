using MantenimientoFlota.Api.Authorization;
using MantenimientoFlota.Api.Common;
using MantenimientoFlota.Application.Interfaces;
using MantenimientoFlota.Domain.DTO.Usuario;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace MantenimientoFlota.Api.Controllers;

[ApiController]
[ProducesResponseType(typeof(MantenimientoFlota.Api.Contracts.ApiErrorResponse), 400)]
[ProducesResponseType(typeof(MantenimientoFlota.Api.Contracts.ApiErrorResponse), 401)]
[ProducesResponseType(typeof(MantenimientoFlota.Api.Contracts.ApiErrorResponse), 403)]
[ProducesResponseType(typeof(MantenimientoFlota.Api.Contracts.ApiErrorResponse), 404)]
[ProducesResponseType(typeof(MantenimientoFlota.Api.Contracts.ApiErrorResponse), 409)]

[Route("api/[controller]")]
[Authorize(Policy = AuthorizationPolicies.SoloAdministrador)]
public sealed class UsuarioController(IUsuarioService service) : ControllerBase
{
    /// <summary>Listar usuarios, con filtros opcionales por rol y por estado; nunca se incluyen hashes ni contraseñas.</summary>
    [ProducesResponseType(typeof(MantenimientoFlota.Domain.DTO.PatternResult.Result<IReadOnlyList<UsuarioDto>>), 200)]
    [HttpGet]
    public async Task<IActionResult> GetAllAsync([FromQuery] string? rol, [FromQuery] bool? activo) =>
        this.FromResult(await service.GetAllAsync(rol, activo));

    /// <summary>Consultar un usuario por identificador.</summary>
    [ProducesResponseType(typeof(MantenimientoFlota.Domain.DTO.PatternResult.Result<UsuarioDto>), 200)]
    [HttpGet("{id:int}", Name = "Usuario_GetById")]
    public async Task<IActionResult> GetByIdAsync(int id) => this.FromResult(await service.GetByIdAsync(id));

    /// <summary>Consultar los roles permitidos.</summary>
    [ProducesResponseType(typeof(MantenimientoFlota.Domain.DTO.PatternResult.Result<IReadOnlyList<RolDto>>), 200)]
    [HttpGet("roles")]
    public async Task<IActionResult> GetRolesAsync() => this.FromResult(await service.GetRolesAsync());

    /// <summary>Crear usuario con contraseña protegida mediante BCrypt.</summary>
    [ProducesResponseType(typeof(MantenimientoFlota.Domain.DTO.PatternResult.Result<UsuarioDto>), 201)]
    [HttpPost]
    public async Task<IActionResult> CreateAsync(CrearUsuarioDto dto)
    {
        var result = await service.CreateAsync(dto);
        return CreatedAtRoute("Usuario_GetById", new { id = result.Data!.Id }, result);
    }

    /// <summary>Actualizar usuario; una contraseña omitida conserva el hash anterior.</summary>
    [ProducesResponseType(typeof(MantenimientoFlota.Domain.DTO.PatternResult.Result<object>), 200)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateAsync(int id, ActualizarUsuarioDto dto) =>
        this.FromResult(await service.UpdateAsync(id, dto));

    /// <summary>Desactivar sin eliminar el usuario ni su actividad.</summary>
    [ProducesResponseType(typeof(MantenimientoFlota.Domain.DTO.PatternResult.Result<object>), 200)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DesactivarAsync(int id) => this.FromResult(await service.DesactivarAsync(id));

    /// <summary>Volver a activar un usuario desactivado.</summary>
    [ProducesResponseType(typeof(MantenimientoFlota.Domain.DTO.PatternResult.Result<object>), 200)]
    [HttpPatch("{id:int}/activar")]
    public async Task<IActionResult> ActivarAsync(int id) => this.FromResult(await service.ActivarAsync(id));
}
