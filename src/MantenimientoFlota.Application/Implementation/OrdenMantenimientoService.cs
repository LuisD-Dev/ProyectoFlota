using MantenimientoFlota.Domain.Exceptions;
using Microsoft.Extensions.Logging;
using MantenimientoFlota.Domain.DTO.PatternResult;
using MapsterMapper;
using MantenimientoFlota.Domain.DTO.OrdenMantenimiento;
using MantenimientoFlota.Application.Interfaces;
using MantenimientoFlota.Domain.Repositories;
using MantenimientoFlota.Domain.Entities;
using MantenimientoFlota.Domain.Constants;

namespace MantenimientoFlota.Application.Implementation;

public class OrdenMantenimientoService : IOrdenMantenimientoService
{
    private readonly IOrdenMantenimientoRepository _repository;
    private readonly IMapper _mapper;
    private readonly ILogger<OrdenMantenimientoService> _logger;
    private readonly ICurrentUser _currentUser;
    private readonly IOrdenProcesoRepository _proceso;

    public OrdenMantenimientoService(
        IOrdenMantenimientoRepository repository, IMapper mapper, ILogger<OrdenMantenimientoService> logger,
        ICurrentUser currentUser, IOrdenProcesoRepository proceso)
    {
        _repository = repository;
        _mapper = mapper;
        _logger = logger;
        _currentUser = currentUser;
        _proceso = proceso;
    }

    /// <summary>
    /// Si el usuario es Solicitante/Consulta, devuelve su id para limitar la consulta a sus propias órdenes;
    /// para los demás roles devuelve null (sin restricción por propietario).
    /// </summary>
    private int? FiltroPorSolicitante()
    {
        if (_currentUser.Rol != NombresRol.SolicitanteConsulta) return null;

        return _currentUser.UsuarioId
            ?? throw new ForbiddenException("No se pudo identificar al usuario autenticado.");
    }

    public async Task<Result<IReadOnlyList<OrdenMantenimientoDto>>> GetAllAsync(int? activoId = null)
    {
        if (activoId is <= 0)
            throw new InvalidRequestException("El identificador del activo debe ser mayor que cero.");
        var ordenes = await _repository.GetAllAsync(activoId, FiltroPorSolicitante());
        _logger.LogDebug("Operación de negocio completada. Operation={Operation}", "OrdenMantenimiento.GetAllAsync");
        return Result<IReadOnlyList<OrdenMantenimientoDto>>.Success(_mapper.Map<List<OrdenMantenimientoDto>>(ordenes), 200);
    }

    public async Task<Result<OrdenMantenimientoDetalleDto>> GetByIdAsync(int id)
    {
        if (id <= 0)
            throw new InvalidRequestException("El identificador debe ser mayor que cero.");
        var fechaReferencia = DateOnly.FromDateTime(DateTime.UtcNow);
        var orden = await _repository.GetDetalleByIdAsync(id);

        if (orden is null)
        {
            throw new ResourceNotFoundException($"No se encontró la orden de mantenimiento con id {id}.");
        }

        var solicitante = FiltroPorSolicitante();
        if (solicitante is not null && orden.UsuarioSolicitanteId != solicitante)
        {
            _logger.LogWarning(
                "Acceso rechazado a una orden ajena. UsuarioId={UsuarioId} OrdenId={OrdenId}", solicitante, id);
            throw new ForbiddenException("Solo puede consultar las órdenes que usted solicitó.");
        }

        // Los componentes almacenados se interpretan como calendario UTC, sin conversión de zona.
        var detalle = _mapper.Map<OrdenMantenimientoDetalleDto>(orden);
        var fechaSolicitud = DateOnly.FromDateTime(orden.FechaSolicitud);
        detalle.DiasTranscurridosDesdeSolicitud = Math.Max(
            0, fechaReferencia.DayNumber - fechaSolicitud.DayNumber);
        var repuestos = await _proceso.GetRepuestosAsync(id);
        var tecnicos = await _proceso.GetTecnicosAsync(id);
        var costoRepuestos = repuestos.Where(x => !x.Pendiente).Sum(x => Common.CalculosAvance.Redondear(x.Cantidad * x.CostoUnitario));
        var costoTrabajo = tecnicos.Sum(x => Common.CalculosAvance.Redondear(x.HorasTrabajadas * x.TarifaPorHora));
        detalle.Totales = new(tecnicos.Sum(x => x.HorasTrabajadas), costoTrabajo, costoRepuestos, orden.EstadoActual == 6 ? orden.CostoTotal : costoRepuestos + costoTrabajo);
        detalle.CostoTotal = detalle.Totales.Total;
        var pendientes = repuestos.Where(x => x.Pendiente).ToList();
        var reanudar = pendientes.Count > 0 && pendientes.GroupBy(x => x.RepuestoId).All(g => g.First().Repuesto.StockActual >= g.Sum(x => x.Cantidad));
        detalle.AccionesDisponibles = FlujoOrden.Siguientes(orden.EstadoActual)
            .Where(n => FlujoOrden.PuedeCambiar(orden.EstadoActual, n, _currentUser.Rol))
            .Where(n => !(orden.EstadoActual == 5 && n == 4 && !reanudar))
            .Where(n => !(n == 4 && orden.Activo.Estado is EstadoActivo.FueraDeServicio or EstadoActivo.DadoDeBaja))
            .Where(n => !(n == 6 && (pendientes.Count > 0 || tecnicos.Count == 0)))
            .Select(n => new MantenimientoFlota.Domain.DTO.Avance2.AccionOrdenDto(n, FlujoOrden.Titulo(n, orden.EstadoActual))).ToList();
        detalle.PuedeRegistrarTecnicos = detalle.PuedeRegistrarRepuestos = orden.EstadoActual == 4 && _currentUser.Rol is NombresRol.Administrador or NombresRol.CoordinadorTecnico;
        _logger.LogDebug("Operación de negocio completada. Operation={Operation}", "OrdenMantenimiento.GetByIdAsync");
        return Result<OrdenMantenimientoDetalleDto>.Success(detalle, 200);
    }

    public async Task<Result<OrdenMantenimientoDto>> CreateAsync(
        CrearOrdenMantenimientoDto dto) => await _proceso.EjecutarAsync(async () =>
    {
        var activoId = dto.ActivoId!.Value;

        var activo = await _repository.GetActivoAsync(activoId);
        if (activo is null)
        {
            throw new ResourceNotFoundException($"No se encontró el activo con id {dto.ActivoId}.");
        }

        if (activo.Estado == EstadoActivo.DadoDeBaja || activo.Estado == EstadoActivo.FueraDeServicio ||
            (activo.Estado == EstadoActivo.EnMantenimiento && !string.Equals(dto.TipoMantenimiento, "Emergencia", StringComparison.OrdinalIgnoreCase)))
            throw new ConflictException("El activo no admite solicitudes normales en su estado actual; en mantenimiento solo se permite Emergencia.");
        var orden = _mapper.Map<OrdenMantenimiento>(dto);
        orden.Codigo = $"OM-{Guid.NewGuid():N}";
        orden.FechaSolicitud = DateTime.UtcNow;
        orden.EstadoActual = EstadoOrdenMantenimiento.Solicitada;
        // El solicitante sale del token; el cliente no puede indicarlo.
        orden.UsuarioSolicitanteId = _currentUser.UsuarioId
            ?? throw new ForbiddenException("No se pudo identificar al usuario autenticado.");

        var ordenCreada = await _repository.AddAsync(orden);
        var ordenCompleta = await _repository.GetByIdAsync(ordenCreada.Id)
            ?? ordenCreada;

        _logger.LogInformation("Operación de negocio completada. Operation={Operation}", "OrdenMantenimiento.CreateAsync");

        return Result<OrdenMantenimientoDto>.Success(_mapper.Map<OrdenMantenimientoDto>(ordenCompleta), 201);
    });
    public async Task<Result<IReadOnlyList<OrdenMantenimientoDto>>> SearchAsync(BuscarOrdenesDto consulta)
    {
        var (items, total) = await _repository.SearchAsync(consulta, FiltroPorSolicitante());
        var data = _mapper.Map<List<OrdenMantenimientoDto>>(items);
        foreach (var item in data)
        {
            var fecha = await _repository.UltimoCambioAsync(item.Id) ?? item.FechaSolicitud;
            item.DiasEnEstadoActual = Math.Max(0, (DateTime.UtcNow.Date - fecha.Date).Days);
        }
        return Result<IReadOnlyList<OrdenMantenimientoDto>>.Paged(data, consulta.PageNumber, consulta.PageSize, total);
    }

}
