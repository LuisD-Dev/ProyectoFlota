namespace MantenimientoFlota.Domain.Constants;

/// <summary>Reglas únicas de transición; compartidas por validación y acciones de la API.</summary>
public static class FlujoOrden
{
    public static int[] Siguientes(int estado) => estado switch
    {
        0 => [1, 7],
        1 => [2, 3, 7],
        2 => [4, 7],
        4 => [6, 7],
        5 => [4, 7],
        _ => []
    };
    public static bool PuedeCambiar(int actual, int nuevo, string? rol) =>
        rol is NombresRol.Administrador or NombresRol.CoordinadorTecnico &&
        Siguientes(actual).Contains(nuevo) &&
        (nuevo is not (2 or 3) || rol == NombresRol.Administrador);
    public static string Titulo(int estado, int actual) => estado switch
    {
        1 => "Diagnosticar",
        2 => "Aprobar",
        3 => "Rechazar",
        4 => actual == 5 ? "Reanudar ejecución" : "Iniciar ejecución",
        6 => "Completar orden",
        7 => "Cancelar orden",
        _ => ""
    };
}
