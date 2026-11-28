import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'

import { Input } from '@/components/ui/input'
import Campo from '@/components/shared/Campo'
import FormActions from '@/components/shared/FormActions'
import FormDialog from '@/components/shared/FormDialog'
import { tecnicoService } from '@/services/tecnicoService'
import {
    getTecnicoEspecialidadDefaultValues,
    tecnicoEspecialidadEdicionSchema,
    tecnicoEspecialidadSchema,
} from '@/schemas/tecnicoEspecialidadSchema'
import { applyServerErrors, getErrorMessage } from '@/utils/apiError'

const CAMPOS = ['especialidadId', 'nivelCertificacion', 'fechaObtencion']

/**
 * Agrega (relacion = null) o edita una especialidad de un técnico.
 * disponibles: especialidades que todavía no tiene asignadas (solo al agregar).
 */
export default function TecnicoEspecialidadFormDialog({
    tecnicoId,
    relacion,
    disponibles,
    onClose,
    onSaved,
}) {
    const [saving, setSaving] = useState(false)
    const editando = relacion != null

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(
            editando
                ? tecnicoEspecialidadEdicionSchema
                : tecnicoEspecialidadSchema,
        ),
        defaultValues: getTecnicoEspecialidadDefaultValues(relacion),
    })

    async function enviar(values) {
        setSaving(true)

        try {
            const datos = {
                nivelCertificacion: values.nivelCertificacion,
                fechaObtencion: values.fechaObtencion,
            }

            if (editando) {
                await tecnicoService.updateEspecialidad(
                    tecnicoId,
                    relacion.especialidadId,
                    datos,
                )
                toast.success('Especialidad actualizada correctamente.')
            } else {
                await tecnicoService.addEspecialidad(tecnicoId, {
                    especialidadId: Number(values.especialidadId),
                    ...datos,
                })
                toast.success('Especialidad agregada al técnico.')
            }

            onSaved()
        } catch (error) {
            if (!applyServerErrors(error, setError, CAMPOS)) {
                setError('root', { message: getErrorMessage(error) })
            }
        } finally {
            setSaving(false)
        }
    }

    return (
        <FormDialog
            title={
                editando
                    ? `Editar certificación: ${relacion.especialidadNombre ?? relacion.nombre}`
                    : 'Agregar especialidad'
            }
            description="Indique el nivel de certificación y la fecha en que se obtuvo."
            saving={saving}
            onClose={onClose}
        >
            <form onSubmit={handleSubmit(enviar)} className="space-y-4" noValidate>
                <fieldset disabled={saving} className="space-y-4">
                    {!editando && (
                        <Campo id="especialidadId" label="Especialidad" error={errors.especialidadId}>
                            {(props) => (
                                <select
                                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                                    {...props}
                                    {...register('especialidadId')}
                                >
                                    <option value="">Seleccione una especialidad</option>
                                    {disponibles.map((item) => (
                                        <option key={item.id} value={String(item.id)}>
                                            {item.nombre}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </Campo>
                    )}

                    <Campo id="nivelCertificacion" label="Nivel de certificación" error={errors.nivelCertificacion}>
                        {(props) => (
                            <Input
                                maxLength={100}
                                placeholder="Ejemplo: Avanzado"
                                {...props}
                                {...register('nivelCertificacion')}
                            />
                        )}
                    </Campo>

                    <Campo id="fechaObtencion" label="Fecha de obtención" error={errors.fechaObtencion}>
                        {(props) => (
                            <Input type="date" {...props} {...register('fechaObtencion')} />
                        )}
                    </Campo>

                    <FormActions
                        rootError={errors.root}
                        submitting={saving}
                        onCancel={onClose}
                    />
                </fieldset>
            </form>
        </FormDialog>
    )
}
