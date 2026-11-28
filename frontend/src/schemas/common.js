import { z } from 'zod'

export const SIN_ANGULARES = /^[^<>]*$/

export function textoObligatorio(etiqueta, max) {
    return z
        .string()
        .max(max, `${etiqueta} no puede superar ${max} caracteres.`)
        .trim()
        .min(1, `${etiqueta} es obligatorio.`)
        .regex(SIN_ANGULARES, `${etiqueta} no puede contener < ni >.`)
}

export function textoOpcional(etiqueta, max) {
    return z
        .string()
        .max(max, `${etiqueta} no puede superar ${max} caracteres.`)
        .regex(SIN_ANGULARES, `${etiqueta} no puede contener < ni >.`)
}

/** Número decimal >= 0 recibido como texto de un <input>. */
export function decimalNoNegativo(etiqueta) {
    return z
        .string()
        .trim()
        .min(1, `${etiqueta} es obligatorio.`)
        .pipe(
            z.coerce
                .number({ error: 'Ingresá un número válido.' })
                .min(0, `${etiqueta} no puede ser negativo.`)
                .max(999999999999, `${etiqueta} es demasiado grande.`),
        )
}

/** Entero >= 0 recibido como texto de un <input>. */
export function enteroNoNegativo(etiqueta) {
    return z
        .string()
        .trim()
        .min(1, `${etiqueta} es obligatorio.`)
        .pipe(
            z.coerce
                .number({ error: 'Ingresá un número válido.' })
                .int(`${etiqueta} debe ser un número entero.`)
                .min(0, `${etiqueta} no puede ser negativo.`)
                .max(2147483647, `${etiqueta} es demasiado grande.`),
        )
}

export function fechaObligatoria(etiqueta) {
    return z
        .string()
        .min(1, `${etiqueta} es obligatoria.`)
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'Ingresá una fecha válida.')
}

export function nuloSiVacio(value) {
    const limpio = value.trim()
    return limpio === '' ? null : limpio
}
