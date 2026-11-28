import { z } from 'zod'
import { nuloSiVacio, textoObligatorio, textoOpcional } from '@/schemas/common'

export const especialidadSchema = z.object({
    nombre: textoObligatorio('El nombre', 100),
    descripcion: textoOpcional('La descripción', 500),
})

export function getEspecialidadDefaultValues(especialidad) {
    return {
        nombre: especialidad?.nombre ?? '',
        descripcion: especialidad?.descripcion ?? '',
    }
}

export function toEspecialidadRequest(values) {
    return {
        nombre: values.nombre,
        descripcion: nuloSiVacio(values.descripcion),
    }
}
