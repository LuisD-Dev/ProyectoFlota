import { z } from "zod";

const identificador = z
  .string()
  .min(1, "Seleccione un registro.")
  .pipe(z.coerce.number().int().min(1).max(2147483647));
const observacion = z
  .string()
  .max(1000, "Máximo 1000 caracteres.")
  .regex(/^[^<>]*$/, "No se permiten los caracteres < ni >.");

function cantidadPositiva(maximo) {
  return z
    .string()
    .trim()
    .min(1, "Ingrese una cantidad.")
    .pipe(
      z.coerce
        .number({ error: "Ingrese un número válido." })
        .min(0.01, "Debe ser mayor que cero.")
        .max(maximo, "La cantidad supera el máximo permitido.")
        .refine(
          (value) => Math.abs(value * 100 - Math.round(value * 100)) < 0.000001,
          "Se permiten como máximo dos decimales.",
        ),
    );
}

export function ordenOperacionSchema(tipo, estado) {
  if (tipo === "tecnico")
    return z.object({
      tecnicoId: identificador,
      horasTrabajadas: cantidadPositiva(400),
    });
  if (tipo === "repuesto")
    return z.object({
      repuestoId: identificador,
      cantidad: cantidadPositiva(999999999999),
    });
  const campos = {
    observacion: [3, 7].includes(estado)
      ? observacion.trim().min(1, "Ingrese la observación.")
      : observacion,
  };
  if (estado === 1) {
    campos.especialidadRequeridaId = identificador;
    campos.prioridad = z.enum(["Baja", "Media", "Alta", "Crítica"]);
    campos.observacion = observacion.min(1, "Ingrese el diagnóstico.");
  }
  if (estado === 2)
    campos.fechaProgramada = z
      .string()
      .min(1, "Seleccione fecha y hora.")
      .refine(
        (value) => Number.isFinite(new Date(value).getTime()),
        "Ingrese una fecha válida.",
      );
  return z.object(campos);
}
