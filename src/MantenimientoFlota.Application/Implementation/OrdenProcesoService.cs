using MapsterMapper;
using MantenimientoFlota.Application.Common;
using MantenimientoFlota.Application.Interfaces;
using MantenimientoFlota.Domain.Constants;
using MantenimientoFlota.Domain.DTO.OrdenMantenimiento;
using MantenimientoFlota.Domain.DTO.PatternResult;
using MantenimientoFlota.Domain.DTO.Repuesto;
using MantenimientoFlota.Domain.Entities;
using MantenimientoFlota.Domain.Exceptions;
using MantenimientoFlota.Domain.Repositories;
using E = MantenimientoFlota.Domain.Constants.EstadoOrdenMantenimiento;

namespace MantenimientoFlota.Application.Implementation;

public sealed class OrdenProcesoService(
    IOrdenProcesoRepository repository,
    IOrdenMantenimientoService consultas,
    IActivoService activos,
    ICurrentUser user,
    IMapper mapper,
    IStockBajoNotifier stockNotifier)
    : IOrdenProcesoService
{
    private const decimal MaximoImporte = 9999999999999999.99m;

    private int UsuarioId =>
        user.UsuarioId
        ?? throw new ForbiddenException(
            "No se pudo identificar al usuario.");

    private async Task<Result<object?>> EjecutarConAlertasAsync(
        Func<List<StockBajoDto>, Task<Result<object?>>> operacion)
    {
        var resultado = await repository.EjecutarAsync(async () =>
        {
            // Cada intento de la transacción tiene su propia lista.
            var alertas = new List<StockBajoDto>();

            var respuesta = await operacion(alertas);

            return (
                Respuesta: respuesta,
                Alertas: alertas);
        });

        // El repositorio ya terminó SaveChangesAsync y CommitAsync.
        foreach (var alerta in resultado.Alertas)
        {
            await stockNotifier.PublicarAsync(alerta);
        }

        return resultado.Respuesta;
    }

    private static void ValidarImporte(decimal importe)
    {
        if (importe < 0 || importe > MaximoImporte)
        {
            throw new InvalidRequestException(
                "El importe supera el máximo permitido.");
        }
    }

    private static void ValidarDosDecimales(decimal valor)
    {
        if (decimal.Round(valor, 2) != valor)
        {
            throw new InvalidRequestException(
                "La cantidad y las horas admiten como máximo dos decimales.");
        }
    }

    private async Task<OrdenMantenimiento> BuscarAsync(int id)
    {
        if (id <= 0)
        {
            throw new InvalidRequestException(
                "El identificador debe ser positivo.");
        }

        return await repository.GetForUpdateAsync(id)
            ?? throw new ResourceNotFoundException(
                "No se encontró la orden.");
    }

    private void RegistrarCambio(
        OrdenMantenimiento orden,
        int nuevo,
        string? observacion)
    {
        if (orden.EstadoActual == nuevo) return;

        repository.Agregar(new HistorialEstado
        {
            OrdenMantenimientoId = orden.Id,
            EstadoAnterior = orden.EstadoActual,
            EstadoNuevo = nuevo,
            FechaUtc = DateTime.UtcNow,
            UsuarioId = UsuarioId,
            Observacion = observacion
        });

        orden.EstadoActual = nuevo;
    }

    private void CambiarActivo(Activo activo, int nuevo, OrdenMantenimiento orden)
    {
        if (activo.Estado == nuevo) return;

        repository.Agregar(new HistorialEstado
        {
            ActivoId = activo.Id,
            OrdenOrigenId = orden.Id,
            EstadoAnterior = activo.Estado,
            EstadoNuevo = nuevo,
            FechaUtc = DateTime.UtcNow,
            UsuarioId = UsuarioId,
            Observacion =
                $"Cambio automático por orden {orden.Codigo}."
        });

        activo.Estado = nuevo;
    }

    public Task<Result<object?>> CambiarEstadoAsync(
        int id,
        CambiarEstadoOrdenDto dto)
        => EjecutarConAlertasAsync(async alertas =>
    {
        var orden = await BuscarAsync(id);

        var nuevo = dto.Estado
            ?? throw new InvalidRequestException(
                "El estado es obligatorio.");

        if ((nuevo is E.Aprobada or E.Rechazada) && user.Rol != NombresRol.Administrador)
        {
            throw new ForbiddenException("Solo un administrador puede aprobar o rechazar una orden.");
        }

        var permitido = FlujoOrden.PuedeCambiar(orden.EstadoActual, nuevo, user.Rol);

        if (!permitido)
        {
            throw new ConflictException(
                "La transición de estado no está permitida.");
        }

        if (nuevo is E.Rechazada or E.Cancelada && string.IsNullOrWhiteSpace(dto.Observacion))
            throw new InvalidRequestException("La observación es obligatoria para rechazar o cancelar.");

        if (nuevo == E.Diagnosticada)
        {
            if (dto.Prioridad is null) throw new InvalidRequestException("El diagnóstico debe indicar la prioridad.");
            var especialidadId = dto.EspecialidadRequeridaId
                ?? throw new InvalidRequestException(
                    "El diagnóstico debe indicar la especialidad requerida.");

            if (await repository.GetEspecialidadAsync(especialidadId)
                is null)
            {
                throw new ResourceNotFoundException(
                    "No se encontró la especialidad.");
            }

            orden.EspecialidadRequeridaId = especialidadId;
            orden.Diagnostico = (dto.Diagnostico ?? dto.Observacion)?.Trim();
            if (string.IsNullOrWhiteSpace(orden.Diagnostico)) throw new InvalidRequestException("El diagnóstico es obligatorio.");
            if (dto.Prioridad is not null) orden.Prioridad = dto.Prioridad;
        }

        if (nuevo == E.Aprobada)
        {
            if (dto.FechaProgramada is null)
            {
                throw new InvalidRequestException(
                    "La aprobación debe indicar una fecha programada.");
            }

            if (dto.FechaProgramada.Value.Kind != DateTimeKind.Utc)
            {
                throw new InvalidRequestException(
                    "La fecha programada debe expresarse en UTC (sufijo Z).");
            }

            if (dto.FechaProgramada < orden.FechaSolicitud ||
                dto.FechaProgramada.Value.AddHours(-6).Date < DateTime.UtcNow.AddHours(-6).Date)
            {
                throw new InvalidRequestException(
                    "La fecha programada no puede ser anterior a hoy ni a la solicitud.");
            }

            orden.FechaProgramada = dto.FechaProgramada;
        }

        if (nuevo == E.EnEjecucion)
        {
            if (orden.EspecialidadRequeridaId is null)
            {
                throw new ConflictException(
                    "La orden requiere un diagnóstico con especialidad.");
            }

            if (orden.Activo.Estado is
                EstadoActivo.FueraDeServicio or EstadoActivo.DadoDeBaja)
            {
                throw new ConflictException(
                    "El activo está fuera de servicio o dado de baja.");
            }

            if (!string.Equals(orden.TipoMantenimiento, "Emergencia", StringComparison.OrdinalIgnoreCase) &&
                await repository.TieneOtraOrdenEnEjecucionAsync(
                orden.ActivoId,
                orden.Id))
            {
                throw new ConflictException(
                    "El activo ya tiene otra orden en ejecución o en espera.");
            }

            if (orden.EstadoActual == E.EnEsperaDeRepuesto)
            {
                var pendientes = (await repository.GetRepuestosAsync(id))
                    .Where(x => x.Pendiente)
                    .ToList();

                if (pendientes.Count == 0 || !HayStock(pendientes))
                {
                    throw new ConflictException(
                        "No hay stock suficiente para reanudar todos los repuestos pendientes.");
                }

                Consumir(pendientes, alertas);
            }

            CambiarActivo(
                orden.Activo,
                EstadoActivo.EnMantenimiento, orden);
        }

        if (nuevo == E.Completada)
        {
            var repuestos = await repository.GetRepuestosAsync(id);

            if (repuestos.Any(x => x.Pendiente))
            {
                throw new ConflictException(
                    "Hay repuestos pendientes.");
            }

            var tecnicos = await repository.GetTecnicosAsync(id);

            if (tecnicos.Count == 0)
            {
                throw new ConflictException(
                    "Debe registrar técnicos y horas antes del cierre.");
            }

            var costoRepuestos = repuestos.Sum(x =>
                decimal.Round(
                    x.Cantidad * x.CostoUnitario,
                    2,
                    MidpointRounding.AwayFromZero));

            var costoTecnicos = tecnicos.Sum(x =>
                decimal.Round(
                    x.HorasTrabajadas * x.TarifaPorHora,
                    2,
                    MidpointRounding.AwayFromZero));

            orden.CostoTotal = decimal.Round(
                costoRepuestos + costoTecnicos,
                2,
                MidpointRounding.AwayFromZero);

            ValidarImporte(orden.CostoTotal);
        }

        if (nuevo == E.Completada && orden.TipoMantenimiento == "Preventivo")
            orden.Activo.KilometrajeBasePreventivo = orden.Activo.KilometrajeActual;

        if (nuevo is E.Completada or E.Cancelada or E.Rechazada)
        {
            orden.FechaCierre = DateTime.UtcNow;
        }

        if (nuevo == E.Completada ||
            (nuevo == E.Cancelada &&
             orden.EstadoActual is E.EnEjecucion or E.EnEsperaDeRepuesto))
        {
            if (orden.Activo.Estado == EstadoActivo.EnMantenimiento &&
                !await repository.TieneOtraOrdenEnEjecucionAsync(orden.ActivoId, orden.Id))
                CambiarActivo(orden.Activo, EstadoActivo.Operativo, orden);
        }

        RegistrarCambio(
            orden,
            nuevo,
            dto.Observacion?.Trim());

        return Result<object?>.Success(
            null,
            200,
            "OK",
            "Estado actualizado e historial registrado.");
    });

    private static bool HayStock(List<RepuestoOrden> lineas)
    {
        return lineas
            .GroupBy(x => x.RepuestoId)
            .All(grupo =>
                grupo.First().Repuesto.StockActual >=
                grupo.Sum(x => x.Cantidad));
    }

    private static void Consumir(
        List<RepuestoOrden> lineas,
        List<StockBajoDto> alertas)
    {
        foreach (var grupo in lineas.GroupBy(x => x.RepuestoId))
        {
            var repuesto = grupo.First().Repuesto;

            var stockAnterior = repuesto.StockActual;

            var estabaBajoMinimo =
                repuesto.StockActual < repuesto.StockMinimo;

            foreach (var linea in grupo)
            {
                repuesto.StockActual -= linea.Cantidad;
                linea.Pendiente = false;
            }

            var alerta = AlertasStock.CrearSiCorresponde(
                repuesto,
                estabaBajoMinimo,
                stockAnterior);

            if (alerta is not null)
            {
                alertas.Add(alerta);
            }
        }
    }

    public Task<Result<object?>> RegistrarRepuestosAsync(
        int id,
        RegistrarRepuestosDto dto)
        => EjecutarConAlertasAsync(async alertas =>
    {
        var orden = await BuscarAsync(id);

        if (orden.EstadoActual != E.EnEjecucion)
        {
            throw new ConflictException(
                "Solo se registran repuestos durante la ejecución.");
        }

        if (dto.Repuestos
            .Select(x => x.RepuestoId)
            .Distinct()
            .Count() != dto.Repuestos.Count)
        {
            throw new InvalidRequestException(
                "No repita un repuesto en la misma solicitud.");
        }

        var lineas = new List<RepuestoOrden>();

        foreach (var item in dto.Repuestos.OrderBy(x => x.RepuestoId))
        {
            ValidarDosDecimales(item.Cantidad);

            var repuesto = await repository.GetRepuestoAsync(
                item.RepuestoId)
                ?? throw new ResourceNotFoundException(
                    "No se encontró uno de los repuestos.");

            var precio = await repository.GetPrecioAsync(
                item.RepuestoId)
                ?? throw new ConflictException(
                    "El repuesto no tiene un precio de proveedor registrado.");

            if (precio > 0 &&
                item.Cantidad > MaximoImporte / precio)
            {
                throw new InvalidRequestException(
                    "El importe supera el máximo permitido.");
            }

            ValidarImporte(item.Cantidad * precio);

            lineas.Add(new RepuestoOrden
            {
                OrdenMantenimientoId = id,
                RepuestoId = repuesto.Id,
                Repuesto = repuesto,
                Cantidad = item.Cantidad,
                CostoUnitario = precio,
                Pendiente = true
            });
        }

        var disponible = HayStock(lineas);

        if (disponible)
        {
            Consumir(lineas, alertas);
        }
        else
        {
            RegistrarCambio(
                orden,
                E.EnEsperaDeRepuesto,
                "Stock insuficiente: no se descontó ningún repuesto del lote.");
        }

        foreach (var linea in lineas)
        {
            repository.Agregar(linea);
        }

        return Result<object?>.Success(
            null,
            200,
            "OK",
            disponible
                ? "Repuestos registrados y stock descontado."
                : "Orden en espera de repuesto. Lote pendiente, sin descuentos de stock.");
    });

    public Task<Result<object?>> AsignarTecnicoAsync(
        int id,
        AsignarTecnicoDto dto)
        => repository.EjecutarAsync(async () =>
    {
        var orden = await BuscarAsync(id);

        if (orden.EstadoActual != E.EnEjecucion)
        {
            throw new ConflictException(
                "Solo se registran técnicos y horas durante la ejecución.");
        }

        ValidarDosDecimales(dto.HorasTrabajadas);

        var tecnico = await repository.GetTecnicoAsync(dto.TecnicoId)
            ?? throw new ResourceNotFoundException(
                "No se encontró el técnico.");

        if (!tecnico.Disponible)
        {
            throw new ConflictException(
                "El técnico no está disponible.");
        }

        if (orden.EspecialidadRequeridaId is null ||
            !await repository.TieneEspecialidadAsync(
                tecnico.Id,
                orden.EspecialidadRequeridaId.Value))
        {
            throw new ConflictException(
                "El técnico no posee la especialidad requerida.");
        }

        if ((await repository.GetTecnicosAsync(id))
            .Any(x => x.TecnicoId == tecnico.Id))
        {
            throw new ConflictException(
                "El técnico ya está registrado en la orden.");
        }

        ValidarImporte(
            tecnico.TarifaPorHora * dto.HorasTrabajadas);

        repository.Agregar(new TecnicoOrden
        {
            OrdenMantenimientoId = id,
            TecnicoId = tecnico.Id,
            HorasTrabajadas = dto.HorasTrabajadas,
            TarifaPorHora = tecnico.TarifaPorHora,
            FechaAsignacionUtc = DateTime.UtcNow
        });

        return Result<object?>.Success(
            null,
            200,
            "OK",
            "Técnico y horas registrados.");
    });

    public async Task<Result<IReadOnlyList<RepuestoOrdenDto>>>
        GetRepuestosAsync(int id)
    {
        // Conserva el control de acceso por propietario.
        await consultas.GetByIdAsync(id);

        var entidades = await repository.GetRepuestosAsync(id);
        var detalles = mapper.Map<List<RepuestoOrdenDto>>(entidades);

        foreach (var detalle in detalles)
        {
            var entidad = entidades.Single(x => x.Id == detalle.Id);
            detalle.StockDisponible = entidad.Repuesto.StockActual;
            detalle.Faltante = detalle.Pendiente ? Math.Max(0, entidades.Where(x => x.Pendiente && x.RepuestoId == detalle.RepuestoId).Sum(x => x.Cantidad) - detalle.StockDisponible) : 0;
            detalle.Subtotal = decimal.Round(
                detalle.Pendiente ? 0 : detalle.Cantidad * detalle.CostoUnitario,
                2,
                MidpointRounding.AwayFromZero);
        }

        return Result<IReadOnlyList<RepuestoOrdenDto>>.Success(
            detalles);
    }

    public async Task<Result<IReadOnlyList<TecnicoOrdenDto>>>
        GetTecnicosAsync(int id)
    {
        var orden = (await consultas.GetByIdAsync(id)).Data!;
        var especialidad = orden.EspecialidadRequeridaId.HasValue ? await repository.GetEspecialidadAsync(orden.EspecialidadRequeridaId.Value) : null;

        var detalles = mapper.Map<List<TecnicoOrdenDto>>(
            await repository.GetTecnicosAsync(id));

        foreach (var detalle in detalles)
        {
            detalle.Subtotal = decimal.Round(
                detalle.HorasTrabajadas * detalle.TarifaPorHora,
                2,
                MidpointRounding.AwayFromZero);
            detalle.EspecialidadNombre = especialidad?.Nombre ?? "Sin especialidad";
        }

        return Result<IReadOnlyList<TecnicoOrdenDto>>.Success(
            detalles);
    }

    public async Task<Result<IReadOnlyList<HistorialEstadoDto>>>
        GetHistorialAsync(int id)
    {
        await consultas.GetByIdAsync(id);

        var historial = await repository.GetHistorialAsync(
            id,
            null,
            null);

        return Result<IReadOnlyList<HistorialEstadoDto>>.Success(
            mapper.Map<List<HistorialEstadoDto>>(historial));
    }

    public async Task<Result<IReadOnlyList<HistorialEstadoDto>>>
        GetHistorialActivoAsync(int id)
    {
        await activos.GetByIdAsync(id);

        var solicitante =
            user.Rol == NombresRol.SolicitanteConsulta
                ? UsuarioId
                : (int?)null;

        var historial = await repository.GetHistorialAsync(
            null,
            id,
            solicitante);

        return Result<IReadOnlyList<HistorialEstadoDto>>.Success(
            mapper.Map<List<HistorialEstadoDto>>(historial));
    }
    public async Task<Result<IReadOnlyList<HistorialEstadoDto>>> HistorialPaginadoAsync(int id, bool activo, int page, int size)
    {
        if (page < 1 || size < 1 || size > 100) throw new InvalidRequestException("Página positiva y tamaño entre 1 y 100 requeridos.");
        if (activo) await activos.GetByIdAsync(id); else await consultas.GetByIdAsync(id);
        var solicitante = user.Rol == NombresRol.SolicitanteConsulta ? UsuarioId : (int?)null;
        var (items, total) = await repository.HistorialPaginadoAsync(activo ? null : id, activo ? id : null, solicitante, page, size);
        return Result<IReadOnlyList<HistorialEstadoDto>>.Paged(mapper.Map<List<HistorialEstadoDto>>(items), page, size, total);
    }

}
