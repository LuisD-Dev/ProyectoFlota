using MantenimientoFlota.Domain.Exceptions;
using Microsoft.Extensions.Logging;
using MantenimientoFlota.Domain.DTO.PatternResult;
using MapsterMapper;
using MantenimientoFlota.Application.Common;
using MantenimientoFlota.Domain.DTO.Activo;
using MantenimientoFlota.Application.Interfaces;
using MantenimientoFlota.Domain.Repositories;
using MantenimientoFlota.Domain.Entities;
using MantenimientoFlota.Domain.Constants;

namespace MantenimientoFlota.Application.Implementation;

public class ActivoService : IActivoService
{
    private readonly IActivoRepository _repository;
    private readonly IActivoImagenStorage _imagenes;
    private readonly IMapper _mapper;
    private readonly ILogger<ActivoService> _logger;
    private readonly ICurrentUser _currentUser;
    private readonly IAvanceRepository _avance;

    public ActivoService(IActivoRepository repository, IActivoImagenStorage imagenes, IMapper mapper, ILogger<ActivoService> logger,
        ICurrentUser currentUser, IAvanceRepository avance)
    {
        _repository = repository;
        _imagenes = imagenes;
        _mapper = mapper;
        _logger = logger;
        _currentUser = currentUser;
        _avance = avance;
    }

    public async Task<Result<IReadOnlyList<ActivoDto>>> SearchAsync(BuscarActivosDto consulta)
    {
        var (items, totalRecords) = await _repository.SearchAsync(consulta);
        var data = _mapper.Map<List<ActivoDto>>(items);
        foreach (var item in data)
        {
            var a = items.Single(x => x.Id == item.Id);
            item.EstadoPreventivo = CalculosAvance.Preventivo(a, await _avance.TieneLecturasAsync(a.Id), false).EstadoPreventivo;
        }
        return Result<IReadOnlyList<ActivoDto>>.Paged(data,
            consulta.PageNumber, consulta.PageSize, totalRecords);
    }

    public async Task<Result<IReadOnlyList<ActivoDto>>> GetAllAsync(
        int? categoriaActivoId = null,
        int? estado = null)
    {
        var activos = await _repository.GetAllAsync(categoriaActivoId, estado);

        _logger.LogDebug("Operación de negocio completada. Operation={Operation}", "Activo.GetAllAsync");

        return Result<IReadOnlyList<ActivoDto>>.Success(_mapper.Map<List<ActivoDto>>(activos), 200);
    }

    public async Task<Result<ActivoDetalleDto>> GetByIdAsync(int id)
    {
        if (id <= 0)
            throw new InvalidRequestException("El identificador debe ser mayor que cero.");
        var fechaReferencia = DateOnly.FromDateTime(DateTime.UtcNow);
        var (activo, cantidad) = await _repository.GetDetalleByIdAsync(id);

        if (activo is null)
        {
            throw new ResourceNotFoundException($"No se encontró el activo con id {id}.");
        }

        // Un Solicitante/Consulta solo ve sus propias órdenes dentro del detalle del activo.
        if (_currentUser.Rol == NombresRol.SolicitanteConsulta)
        {
            var usuarioId = _currentUser.UsuarioId
                ?? throw new ForbiddenException("No se pudo identificar al usuario autenticado.");
            activo.OrdenesMantenimiento = activo.OrdenesMantenimiento
                .Where(orden => orden.UsuarioSolicitanteId == usuarioId)
                .ToList();
            cantidad = activo.OrdenesMantenimiento.Count;
        }

        var detalle = _mapper.Map<ActivoDetalleDto>(activo);
        detalle.CantidadOrdenes = cantidad;
        detalle.AntiguedadAnios = CalculosFecha.CalcularAntiguedadAnios(
            activo.FechaAdquisicion, fechaReferencia);
        _logger.LogDebug("Operación de negocio completada. Operation={Operation}", "Activo.GetByIdAsync");
        return Result<ActivoDetalleDto>.Success(detalle, 200);
    }

    public async Task<Result<ActivoDto>> CreateAsync(CrearActivoDto dto)
    {
        if (_imagenes.EsRutaReservada(dto.ImagenUrl))
        {
            throw new InvalidRequestException("Las rutas de imágenes administradas solo pueden asignarse mediante la carga de imagen del activo.", new Dictionary<string, string[]> { ["ImagenUrl"] = ["Las rutas de imágenes administradas solo pueden asignarse mediante la carga de imagen del activo."] });
        }

        var codigo = dto.Codigo.Trim();

        if (await _repository.ExistsByCodigoAsync(codigo))
        {
            throw new ConflictException("Ya existe un activo con el código indicado.");
        }

        var categoriaActivoId = dto.CategoriaActivoId!.Value;

        if (!await _repository.CategoriaExisteAsync(categoriaActivoId))
        {
            throw new InvalidRequestException("No existe una categoría de activo con el identificador indicado.", new Dictionary<string, string[]> { ["CategoriaActivoId"] = ["No existe una categoría de activo con el identificador indicado."] });
        }

        var activo = _mapper.Map<Activo>(dto);

        var activoCreado = await _repository.AddAsync(activo)
            ?? activo;

        var activoCompleto = await _repository.GetByIdAsync(activoCreado.Id)
            ?? activoCreado;

        _logger.LogInformation("Operación de negocio completada. Operation={Operation}", "Activo.CreateAsync");

        return Result<ActivoDto>.Success(_mapper.Map<ActivoDto>(activoCompleto), 201);
    }

    public async Task<Result<object?>> UpdateAsync(
        int id,
        ActualizarActivoDto dto)
    {
        if (id <= 0)
            throw new InvalidRequestException("El identificador debe ser mayor que cero.");
        var activoExistente = await _repository.GetForUpdateAsync(id);

        if (activoExistente is null)
        {
            throw new ResourceNotFoundException($"No se encontró el activo con id {id}.");
        }

        if (_imagenes.EsRutaReservada(dto.ImagenUrl)
            && !(dto.ImagenUrl == activoExistente.ImagenUrl
                && _imagenes.EsRutaAdministrada(id, activoExistente.ImagenUrl)))
        {
            throw new InvalidRequestException("Las rutas de imágenes administradas solo pueden asignarse mediante la carga de imagen del activo.", new Dictionary<string, string[]> { ["ImagenUrl"] = ["Las rutas de imágenes administradas solo pueden asignarse mediante la carga de imagen del activo."] });
        }

        var codigo = dto.Codigo.Trim();

        if (await _repository.ExistsByCodigoAsync(codigo, id))
        {
            throw new ConflictException("Ya existe un activo con el código indicado.");
        }

        var categoriaActivoId = dto.CategoriaActivoId!.Value;

        if (!await _repository.CategoriaExisteAsync(categoriaActivoId))
        {
            throw new InvalidRequestException("No existe una categoría de activo con el identificador indicado.", new Dictionary<string, string[]> { ["CategoriaActivoId"] = ["No existe una categoría de activo con el identificador indicado."] });
        }

        if (activoExistente.Estado != dto.Estado!.Value
            && await TieneConflictoEstadoAdministrativoAsync(id, dto.Estado.Value))
        {
            throw new ConflictException("No se puede cambiar el estado del activo porque tiene órdenes de mantenimiento abiertas.");
        }

        if (dto.Estado != activoExistente.Estado)
            throw new ConflictException("El estado solo se cambia mediante acciones administrativas o por el proceso de la orden.");
        if (dto.KilometrajeActual != activoExistente.KilometrajeActual)
            throw new ConflictException("El kilometraje se actualiza mediante el registro de lecturas.");
        var activoActualizado = _mapper.Map(dto, activoExistente);
        activoActualizado.Id = id;
        activoActualizado.ImagenUrl = _imagenes.EsRutaAdministrada(id, activoExistente.ImagenUrl)
            ? activoExistente.ImagenUrl : dto.ImagenUrl ?? string.Empty;

        activoActualizado.KilometrajeBasePreventivo = activoExistente.KilometrajeBasePreventivo;
        activoActualizado.IntervaloPreventivoKm = activoExistente.IntervaloPreventivoKm;
        activoActualizado.UmbralAvisoPreventivo = activoExistente.UmbralAvisoPreventivo;
        await _repository.UpdateAsync(activoActualizado, _currentUser.UsuarioId);

        _logger.LogInformation("Operación de negocio completada. Operation={Operation}", "Activo.UpdateAsync");

        return Result<object?>.Success(null, 200, "OK", "Operación completada.");
    }

    public async Task<Result<object?>> CambiarEstadoAdministrativoAsync(
        int id,
        CambiarEstadoActivoDto dto)
    {
        if (id <= 0)
            throw new InvalidRequestException("El identificador debe ser mayor que cero.");
        if (dto.Estado is not (EstadoActivo.FueraDeServicio or EstadoActivo.DadoDeBaja))
        {
            throw new InvalidRequestException("Solo se permite establecer el estado FueraDeServicio o DadoDeBaja.", new Dictionary<string, string[]> { ["Estado"] = ["Solo se permite establecer el estado FueraDeServicio o DadoDeBaja."] });
        }

        var activo = await _repository.GetForUpdateAsync(id);
        if (activo is null)
        {
            throw new ResourceNotFoundException($"No se encontró el activo con id {id}.");
        }

        if (await TieneConflictoEstadoAdministrativoAsync(id, dto.Estado.Value))
        {
            throw new ConflictException("No se puede cambiar el estado del activo porque tiene órdenes de mantenimiento abiertas.");
        }

        if (activo.Estado == dto.Estado.Value)
        {
            _logger.LogInformation("Operación de negocio completada. Operation={Operation}", "Activo.CambiarEstadoAdministrativoAsync");
            return Result<object?>.Success(null, 200, "OK", "Operación completada.");
        }

        activo.Estado = dto.Estado.Value;
        await _repository.UpdateEstadoAsync(activo, _currentUser.UsuarioId, dto.Observacion.Trim());
        _logger.LogInformation("Operación de negocio completada. Operation={Operation}", "Activo.CambiarEstadoAdministrativoAsync");
        return Result<object?>.Success(null, 200, "OK", "Operación completada.");
    }

    private async Task<bool> TieneConflictoEstadoAdministrativoAsync(int id, int destino)
    {
        return destino is EstadoActivo.FueraDeServicio or EstadoActivo.DadoDeBaja
            && await _repository.HasOpenMaintenanceOrdersAsync(id);
    }

    public async Task<Result<object?>> DeleteAsync(int id)
    {
        if (id <= 0)
            throw new InvalidRequestException("El identificador debe ser mayor que cero.");
        var activo = await _repository.GetForUpdateAsync(id);

        if (activo is null)
        {
            throw new ResourceNotFoundException($"No se encontró el activo con id {id}.");
        }

        if (await _repository.HasAssociatedMaintenanceOrdersAsync(id))
        {
            throw new ConflictException("No se puede eliminar el activo porque tiene órdenes de mantenimiento asociadas.");
        }

        if (activo.Estado == EstadoActivo.DadoDeBaja)
        {
            _logger.LogInformation("Operación de negocio completada. Operation={Operation}", "Activo.DeleteAsync");
            return Result<object?>.Success(null, 200, "OK", "Operación completada.");
        }

        activo.Estado = EstadoActivo.DadoDeBaja;
        await _repository.UpdateEstadoAsync(activo, _currentUser.UsuarioId);

        _logger.LogInformation("Operación de negocio completada. Operation={Operation}", "Activo.DeleteAsync");

        return Result<object?>.Success(null, 200, "OK", "Operación completada.");
    }

    public async Task<Result<ActivoImagenDto>> ActualizarImagenAsync(
        int id, Stream contenido, string extension, CancellationToken cancellationToken)
    {
        if (id <= 0)
            throw new InvalidRequestException("El identificador debe ser mayor que cero.");
        var activo = await _repository.GetByIdAsync(id);
        if (activo is null) throw new ResourceNotFoundException($"No se encontró el activo con id {id}.");

        var nuevaRuta = await _imagenes.GuardarAsync(id, contenido, extension, cancellationToken);
        try
        {
            await _repository.ActualizarImagenUrlAsync(id, nuevaRuta, cancellationToken);
        }
        catch (ImagenUpdateRejectedException)
        {
            await _imagenes.EliminarSiAdministradaAsync(id, nuevaRuta);
            throw;
        }
        // Otros fallos pueden tener resultado SQL incierto: conservar ambos archivos.
        await _imagenes.EliminarSiAdministradaAsync(id, activo.ImagenUrl);
        _logger.LogInformation("Operación de negocio completada. Operation={Operation}", "Activo.ActualizarImagenAsync");
        return Result<ActivoImagenDto>.Success(new ActivoImagenDto(id, nuevaRuta), 200);
    }

}
