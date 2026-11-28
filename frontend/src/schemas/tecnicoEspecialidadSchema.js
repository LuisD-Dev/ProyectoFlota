import { z } from 'zod'
import { fechaObligatoria, textoObligatorio } from '@/schemas/common'

export const tecnicoEspecialidadSchema = z.object({
    especialidadId: z.string().min(1, 'Seleccioná una especialidad.'),
    nivelCertificacion: textoObligatorio('El nivel de certificación', 100),
    fechaObtencion: fechaObligatoria('La fecha de obtención'),
})

// En edición la especialidad no cambia, solo nivel y fecha.
export const tecnicoEspecialidadEdicionSchema =
    tecnicoEspecialidadSchema.omit({ especialidadId: true })

export function getTecnicoEspecialidadDefaultValues(relacion) {
    return {
        especialidadId: relacion ? String(relacion.especialidadId) : '',
        nivelCertificacion: relacion?.nivelCertificacion ?? '',
        fechaObtencion: relacion?.fechaObtencion?.slice(0, 10) ?? '',
    }
}
