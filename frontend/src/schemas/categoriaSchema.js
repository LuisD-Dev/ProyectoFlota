import { z } from "zod";

export const categoriaSchema = z.object({
  umbralAvisoPreventivo: z
    .string()
    .min(1, "Ingrese el umbral.")
    .pipe(z.coerce.number().min(1).max(99)),
  nombre: z
    .string()
    .max(100, "El nombre no puede superar 100 caracteres.")
    .trim()
    .min(1, "El nombre es obligatorio.")
    .regex(/^[^<>]*$/, "El nombre no puede contener < ni >."),

  descripcion: z
    .string()
    .max(500, "La descripción no puede superar 500 caracteres.")
    .regex(/^[^<>]*$/, "La descripción no puede contener < ni >."),

  intervaloMantenimientoKm: z
    .string()
    .trim()
    .min(1, "El intervalo de mantenimiento es obligatorio.")
    .pipe(
      z.coerce
        .number({ error: "Ingrese un número válido." })
        .int("El intervalo debe ser un número entero.")
        .min(0, "El intervalo no puede ser negativo.")
        .max(2147483647, "El intervalo es demasiado grande."),
    ),
});

export function getCategoriaDefaultValues(categoria) {
  return {
    nombre: categoria?.nombre ?? "",
    umbralAvisoPreventivo: String(categoria?.umbralAvisoPreventivo ?? 80),
    descripcion: categoria?.descripcion ?? "",
    intervaloMantenimientoKm: String(categoria?.intervaloMantenimientoKm ?? 0),
  };
}

export function toCategoriaRequest(values) {
  return {
    nombre: values.nombre,
    umbralAvisoPreventivo: values.umbralAvisoPreventivo,
    descripcion: values.descripcion.trim() || null,
    intervaloMantenimientoKm: values.intervaloMantenimientoKm,
  };
}
