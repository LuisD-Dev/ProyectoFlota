import { z } from 'zod'
import {
    decimalNoNegativo,
    nuloSiVacio,
    textoObligatorio,
    textoOpcional,
} from '@/schemas/common'

export const tecnicoSchema = z.object({
    nombreCompleto: textoObligatorio('El nombre completo', 150),
    identificacion: textoObligatorio('La identificación', 50),
    telefono: textoOpcional('El teléfono', 30),
    correo: z
        .string()
        .max(254, 'El correo no puede superar 254 caracteres.')
        .trim()
        .refine(
            (value) => value === '' || z.email().safeParse(value).success,
            'Ingresá un correo válido.',
        ),
    disponible: z.boolean(),
    tarifaPorHora: decimalNoNegativo('La tarifa por hora'),
})

export function getTecnicoDefaultValues(tecnico) {
    return {
        nombreCompleto: tecnico?.nombreCompleto ?? '',
        identificacion: tecnico?.identificacion ?? '',
        telefono: tecnico?.telefono ?? '',
        correo: tecnico?.correo ?? '',
        disponible: tecnico?.disponible ?? true,
        tarifaPorHora: String(tecnico?.tarifaPorHora ?? 0),
    }
}

export function toTecnicoRequest(values) {
    return {
        nombreCompleto: values.nombreCompleto,
        identificacion: values.identificacion,
        telefono: nuloSiVacio(values.telefono),
        correo: nuloSiVacio(values.correo),
        disponible: values.disponible,
        tarifaPorHora: values.tarifaPorHora,
    }
}
