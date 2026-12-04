using MantenimientoFlota.Domain.DTO.Avance2;
using MantenimientoFlota.Domain.DTO.PatternResult;
namespace MantenimientoFlota.Application.Interfaces;

public interface IAvanceService
{
    Task<Result<List<PreventivoDto>>> EvaluarAsync();
    Task<Result<PreventivoDto>> PreventivoAsync(int id);
    Task<Result<object?>> LecturasAsync(int id);
    Task<Result<object?>> RegistrarLecturaAsync(int id, LecturaRequest dto);
    Task<Result<object?>> ReglaAsync(int id, ReglaPreventivoRequest dto);
    Task<Result<object?>> GenerarAsync(int id);
    Task<Result<List<ProveedorScoreDto>>> ScoringAsync(int id);
    Task<Result<object?>> EntradaAsync(int id, EntradaStockRequest dto);
    Task<Result<object?>> ElegiblesAsync(int id);
    Task<Result<DashboardDto>> DashboardAsync(DateOnly? desde, DateOnly? hasta);
    Task<Result<ReporteCostosDto>> CostosAsync(int id);
}
