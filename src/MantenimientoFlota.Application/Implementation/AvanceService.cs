using MantenimientoFlota.Application.Common;
using MantenimientoFlota.Application.Interfaces;
using MantenimientoFlota.Domain.Repositories;
using MantenimientoFlota.Domain.Constants;
using MantenimientoFlota.Domain.DTO.Avance2;
using MantenimientoFlota.Domain.DTO.PatternResult;
using MantenimientoFlota.Domain.DTO.OrdenMantenimiento;
using MantenimientoFlota.Domain.Entities;
using MantenimientoFlota.Domain.Exceptions;
namespace MantenimientoFlota.Application.Implementation;

public sealed class AvanceService(IAvanceRepository repo, IOrdenMantenimientoService ordenes,
    IOrdenProcesoRepository proceso, ICurrentUser user) : IAvanceService
{
    private int Actor => user.UsuarioId ?? throw new ForbiddenException("No se pudo identificar al usuario.");
    private void Administrador() { if (user.Rol != NombresRol.Administrador) throw new ForbiddenException("Solo un administrador puede realizar esta operación."); }
    private void Gestion() { if (user.Rol is not (NombresRol.Administrador or NombresRol.CoordinadorTecnico)) throw new ForbiddenException("No tiene permiso para consultar esta información."); }
    private async Task<Activo> Activo(int id) => id > 0 ? await repo.ActivoAsync(id) ?? throw new ResourceNotFoundException("No se encontró el activo.") : throw new InvalidRequestException("El identificador debe ser positivo.");
    public async Task<Result<PreventivoDto>> PreventivoAsync(int id)
    {
        var a = await Activo(id);
        return Result<PreventivoDto>.Success(CalculosAvance.Preventivo(a, await repo.TieneLecturasAsync(id), await repo.PreventivoAbiertoAsync(id)));
    }
    public async Task<Result<List<PreventivoDto>>> EvaluarAsync()
    {
        Gestion(); var lista = new List<PreventivoDto>();
        foreach (var a in await repo.ActivosAsync()) if (a.Estado == 0) lista.Add((await PreventivoAsync(a.Id)).Data!);
        return Result<List<PreventivoDto>>.Success(lista.OrderByDescending(x => x.EstadoPreventivo == "Vencido" ? 2 : x.EstadoPreventivo == "Próximo" ? 1 : 0).ThenByDescending(x => x.PorcentajeUso).ThenBy(x => x.Codigo).ToList());
    }
    public async Task<Result<object?>> LecturasAsync(int id)
    {
        await Activo(id);
        return Result<object?>.Success((await repo.LecturasAsync(id)).Select(x => new { x.Id, x.Kilometraje, x.FechaUtc, x.UsuarioId, Usuario = x.Usuario.NombreCompleto }));
    }
    public Task<Result<object?>> RegistrarLecturaAsync(int id, LecturaRequest dto) => repo.TransaccionAsync(async () =>
    {
        Administrador(); var a = await Activo(id);
        if (dto.Kilometraje is null or < 0) throw new InvalidRequestException("El kilometraje es obligatorio y no negativo.");
        if (a.Estado == 3 || dto.Kilometraje < a.KilometrajeActual) throw new ConflictException("No se permite disminuir kilometraje ni registrar lecturas en un activo dado de baja.");
        a.KilometrajeActual = dto.Kilometraje.Value;
        repo.Agregar(new LecturaActivo { ActivoId = id, Kilometraje = a.KilometrajeActual, FechaUtc = DateTime.UtcNow, UsuarioId = Actor });
        return Result<object?>.Success(null, 201, "Creado", "Lectura registrada.");
    });
    public Task<Result<object?>> ReglaAsync(int id, ReglaPreventivoRequest dto) => repo.TransaccionAsync(async () =>
    {
        Administrador(); var a = await Activo(id); a.IntervaloPreventivoKm = dto.IntervaloKm; a.UmbralAvisoPreventivo = dto.UmbralAviso;
        return Result<object?>.Success(null, 200, "OK", "Regla actualizada; valores vacíos heredan la categoría.");
    });
    public Task<Result<object?>> GenerarAsync(int id) => repo.TransaccionAsync(async () =>
    {
        Administrador(); var estado = (await PreventivoAsync(id)).Data!;
        if (!estado.PuedeGenerar) throw new ConflictException(estado.Bloqueo!);
        var o = new OrdenMantenimiento { Codigo = $"OM-{Guid.NewGuid():N}", ActivoId = id, Motivo = $"Preventivo por kilometraje ({estado.PorcentajeUso}% del intervalo).", TipoMantenimiento = "Preventivo", Prioridad = "Media", FechaSolicitud = DateTime.UtcNow, UsuarioSolicitanteId = Actor };
        repo.Agregar(o);
        repo.Agregar(new HistorialEstado { OrdenMantenimiento = o, EstadoNuevo = 0, FechaUtc = DateTime.UtcNow, UsuarioId = Actor, Observacion = "Solicitud preventiva generada por evaluación." });
        return Result<object?>.Success(new { o.Codigo }, 201, "Creado", "Orden preventiva generada.");
    });
    public async Task<Result<List<ProveedorScoreDto>>> ScoringAsync(int id)
    {
        Gestion(); if (await repo.RepuestoAsync(id) is null) throw new ResourceNotFoundException("No se encontró el repuesto.");
        return Result<List<ProveedorScoreDto>>.Success(CalculosAvance.Scoring(await repo.ProveedoresAsync(id)));
    }
    public Task<Result<object?>> EntradaAsync(int id, EntradaStockRequest dto) => repo.TransaccionAsync(async () =>
    {
        Administrador(); var r = await repo.RepuestoAsync(id) ?? throw new ResourceNotFoundException("No se encontró el repuesto.");
        if (dto.Cantidad is null or <= 0 || decimal.Round(dto.Cantidad.Value, 2) != dto.Cantidad) throw new InvalidRequestException("La cantidad debe ser positiva y admitir como máximo dos decimales.");
        if (r.StockActual > 9999999999999999.99m - dto.Cantidad) throw new InvalidRequestException("La entrada supera el límite del inventario.");
        r.StockActual += dto.Cantidad.Value;
        repo.Agregar(new EntradaStock { RepuestoId = id, Cantidad = dto.Cantidad.Value, Observacion = dto.Observacion.Trim(), FechaUtc = DateTime.UtcNow, UsuarioId = Actor });
        return Result<object?>.Success(null, 201, "Creado", "Entrada registrada. Puede reanudar las órdenes que tengan stock suficiente.");
    });
    public async Task<Result<object?>> ElegiblesAsync(int id)
    {
        Gestion(); var o = (await ordenes.GetByIdAsync(id)).Data!;
        return Result<object?>.Success(o.EstadoActual == 4 && o.EspecialidadRequeridaId.HasValue ? (await repo.ElegiblesAsync(o.EspecialidadRequeridaId.Value, id)).Select(t => new { t.Id, t.NombreCompleto, t.Disponible, t.TarifaPorHora }) : []);
    }
    public async Task<Result<DashboardDto>> DashboardAsync(DateOnly? desde, DateOnly? hasta)
    {
        Administrador(); if (hasta == DateOnly.MaxValue) throw new InvalidRequestException("La fecha final debe ser anterior al 31/12/9999."); if (desde > hasta) throw new InvalidRequestException("La fecha inicial no puede superar la final.");
        var conteos = await repo.ConteosAsync(desde?.ToDateTime(TimeOnly.MinValue), hasta?.AddDays(1).ToDateTime(TimeOnly.MinValue));
        var stock = await repo.StockBajoAsync();
        var dto = new DashboardDto { OrdenesPorEstado = Enumerable.Range(0, 8).Select(i => new EstadoCantidadDto(i, conteos.SingleOrDefault(x => x.Estado == i)?.Cantidad ?? 0)).ToList(), Preventivos = (await EvaluarAsync()).Data!.Where(x => x.EstadoPreventivo is "Próximo" or "Vencido").Take(10).ToList(), StockBajo = stock };
        foreach (var r in stock) dto.ProveedoresRecomendados[r.Id] = CalculosAvance.Scoring(await repo.ProveedoresAsync(r.Id)).FirstOrDefault();
        return Result<DashboardDto>.Success(dto);
    }
    public async Task<Result<ReporteCostosDto>> CostosAsync(int id)
    {
        Gestion(); var o = (await ordenes.GetByIdAsync(id)).Data!;
        var r = await proceso.GetRepuestosAsync(id); var t = await proceso.GetTecnicosAsync(id);
        var materiales = r.Where(x => !x.Pendiente).Sum(x => CalculosAvance.Redondear(x.Cantidad * x.CostoUnitario));
        var trabajo = t.Sum(x => CalculosAvance.Redondear(x.HorasTrabajadas * x.TarifaPorHora));
        var total = o.EstadoActual == 6 ? o.CostoTotal : materiales + trabajo;
        var comparacion = await repo.CompararAsync(id, o.TipoMantenimiento, o.Prioridad);
        var dto = new ReporteCostosDto { OrdenId = id, Codigo = o.Codigo, Activo = o.ActivoNombre, Tipo = o.TipoMantenimiento, Prioridad = o.Prioridad, FechaSolicitud = o.FechaSolicitud, FechaCierre = o.FechaCierre, Definitivo = o.EstadoActual == 6, Totales = new(t.Sum(x => x.HorasTrabajadas), trabajo, materiales, total), MuestraComparacion = comparacion.Cantidad };
        dto.Lineas.AddRange(r.Select(x => new LineaCostoDto("Repuesto", x.Repuesto.Nombre, x.Cantidad, x.CostoUnitario, x.Pendiente ? 0 : CalculosAvance.Redondear(x.Cantidad * x.CostoUnitario), x.Pendiente)));
        dto.Lineas.AddRange(t.Select(x => new LineaCostoDto("Mano de obra", x.Tecnico.NombreCompleto, x.HorasTrabajadas, x.TarifaPorHora, CalculosAvance.Redondear(x.HorasTrabajadas * x.TarifaPorHora), false)));
        if (total > 0) { dto.PorcentajeManoObra = CalculosAvance.Redondear(trabajo * 100 / total); dto.PorcentajeRepuestos = CalculosAvance.Redondear(materiales * 100 / total); }
        if (comparacion.Cantidad > 0)
        {
            var prom = CalculosAvance.Redondear(comparacion.Promedio); dto.PromedioComparable = prom; dto.Diferencia = total - prom;
            dto.LimiteInferior = CalculosAvance.Redondear(prom * .8m); dto.LimiteSuperior = CalculosAvance.Redondear(prom * 1.2m);
            dto.Banda = total < dto.LimiteInferior ? "Bajo lo esperado" : total > dto.LimiteSuperior ? "Sobre lo esperado" : "Dentro de lo esperado";
        }
        return Result<ReporteCostosDto>.Success(dto);
    }
}
