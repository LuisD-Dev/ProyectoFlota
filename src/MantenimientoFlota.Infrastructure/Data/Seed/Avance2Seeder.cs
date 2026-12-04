using MantenimientoFlota.Domain.Entities;
using Microsoft.EntityFrameworkCore;
namespace MantenimientoFlota.Infrastructure.Data.Seed;

/// <summary>Datos adicionales de defensa, solo con seeding de desarrollo habilitado.</summary>
public static class Avance2Seeder
{
    public static void Seed(AppDbContext db, string? password)
        => SeedAsync(db, password).GetAwaiter().GetResult();
    public static async Task SeedAsync(AppDbContext db, string? password, CancellationToken ct = default)
    {
        if (await db.OrdenesMantenimiento.AnyAsync(x => x.Codigo == "OM-AVANCE-ESTADO-0", ct)) return;
        if (string.IsNullOrWhiteSpace(password) || password.Length < 12)
            throw new InvalidOperationException("Configure Seed:Demo:Password (mínimo 12 caracteres) para crear usuarios de demostración.");
        await using var transaction = await db.Database.BeginTransactionAsync(ct);
        foreach (var (login, rol, nombre) in new[] { ("coordinador", 2, "Coordinación de mantenimiento"), ("solicitante", 3, "Consulta y solicitudes") })
        {
            if (await db.Usuarios.AnyAsync(x => x.Login == login, ct)) continue;
            db.Usuarios.Add(new Usuario
            {
                Login = login,
                RolId = rol,
                NombreCompleto = nombre,
                Correo = login + "@flota.example",
                Activo = true,
                FechaCreacionUtc = DateTime.UtcNow,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(password)
            });
        }
        await db.SaveChangesAsync(ct);
        var actor = await db.Usuarios.SingleAsync(x => x.Login == "solicitante", ct);
        var admin = await db.Usuarios.SingleAsync(x => x.Login == "admin", ct);
        var categoria = await db.CategoriasActivo.OrderBy(x => x.Id).FirstAsync(ct);
        var especialidad = await db.Especialidades.OrderBy(x => x.Id).FirstAsync(ct);
        var tecnico = await db.Tecnicos.Where(x => db.TecnicoEspecialidades.Any(t => t.TecnicoId == x.Id && t.EspecialidadId == especialidad.Id)).OrderBy(x => x.Id).FirstAsync(ct);
        var repuesto = await db.Repuestos.OrderBy(x => x.Id).FirstAsync(ct);
        for (var estado = 0; estado < 8; estado++)
        {
            var a = new Activo
            {
                Codigo = $"VEH-AVANCE-{estado + 101:000}",
                Nombre = $"Unidad demostración estado {estado}",
                CategoriaActivoId = categoria.Id,
                FechaAdquisicion = DateOnly.FromDateTime(DateTime.UtcNow.AddYears(-2)),
                ValorReferencia = 10000000,
                Estado = estado is 4 or 5 ? 1 : 0,
                KilometrajeActual = 12000,
                KilometrajeBasePreventivo = 12000,
                IntervaloPreventivoKm = 5000
            };
            db.Activos.Add(a);
            var o = new OrdenMantenimiento
            {
                Codigo = $"OM-AVANCE-ESTADO-{estado}",
                Activo = a,
                UsuarioSolicitanteId = actor.Id,
                EstadoActual = estado,
                TipoMantenimiento = "Correctivo",
                Prioridad = "Media",
                Motivo = "Caso de demostración del Avance 2.",
                FechaSolicitud = DateTime.UtcNow.AddDays(-8),
                FechaProgramada = estado >= 2 && estado != 3 ? DateTime.UtcNow.AddDays(1) : null,
                FechaCierre = estado is 3 or 6 or 7 ? DateTime.UtcNow.AddDays(-1) : null,
                EspecialidadRequeridaId = estado == 0 ? null : especialidad.Id,
                Diagnostico = estado == 0 ? null : "Revisión de sistema mecánico.",
                CostoTotal = estado == 6 ? 30000 : 0
            };
            db.OrdenesMantenimiento.Add(o);
            db.Add(new HistorialEstado { OrdenMantenimiento = o, EstadoNuevo = estado, FechaUtc = o.FechaCierre ?? o.FechaSolicitud, UsuarioId = admin.Id, Observacion = "Estado inicial de demostración." });
            if (estado == 6) db.Add(new TecnicoOrden { OrdenMantenimiento = o, TecnicoId = tecnico.Id, HorasTrabajadas = 2, TarifaPorHora = 15000, FechaAsignacionUtc = DateTime.UtcNow.AddDays(-2) });
            if (estado == 5) db.Add(new RepuestoOrden { OrdenMantenimiento = o, RepuestoId = repuesto.Id, Cantidad = repuesto.StockActual + 2, CostoUnitario = 5000, Pendiente = true });
        }
        foreach (var (codigo, km) in new[] { ("VEH-AVANCE-201", 14200), ("VEH-AVANCE-202", 15300) })
        {
            var a = new Activo
            {
                Codigo = codigo,
                Nombre = codigo.EndsWith("201") ? "Unidad preventivo próximo" : "Unidad preventivo vencido",
                CategoriaActivoId = categoria.Id,
                FechaAdquisicion = DateOnly.FromDateTime(DateTime.UtcNow.AddYears(-1)),
                ValorReferencia = 15000000,
                Estado = 0,
                KilometrajeActual = km,
                KilometrajeBasePreventivo = 10000,
                IntervaloPreventivoKm = 5000,
                UmbralAvisoPreventivo = 80
            };
            db.Activos.Add(a); db.Add(new LecturaActivo { Activo = a, Kilometraje = km, FechaUtc = DateTime.UtcNow.AddDays(-1), UsuarioId = admin.Id });
        }
        await db.SaveChangesAsync(ct); await transaction.CommitAsync(ct);
    }
}
