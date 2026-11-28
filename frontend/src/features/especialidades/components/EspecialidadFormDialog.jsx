import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'

import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import Campo from '@/components/shared/Campo'
import FormActions from '@/components/shared/FormActions'
import FormDialog from '@/components/shared/FormDialog'
import { especialidadService } from '@/services/especialidadService'
import {
    especialidadSchema,
    getEspecialidadDefaultValues,
    toEspecialidadRequest,
} from '@/schemas/especialidadSchema'
import { applyServerErrors, getErrorMessage } from '@/utils/apiError'

export default function EspecialidadFormDialog({ especialidad, onClose, onSaved }) {
    const [saving, setSaving] = useState(false)
    const editando = especialidad != null

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(especialidadSchema),
        defaultValues: getEspecialidadDefaultValues(especialidad),
    })

    async function enviar(values) {
        setSaving(true)

        try {
            const request = toEspecialidadRequest(values)

            if (editando) {
                await especialidadService.update(especialidad.id, request)
                toast.success('Especialidad actualizada correctamente.')
            } else {
                await especialidadService.create(request)
                toast.success('Especialidad registrada correctamente.')
            }

            onSaved()
        } catch (error) {
            if (!applyServerErrors(error, setError, ['nombre', 'descripcion'])) {
                setError('root', { message: getErrorMessage(error) })
            }
        } finally {
            setSaving(false)
        }
    }

    return (
        <FormDialog
            title={editando ? 'Editar especialidad' : 'Nueva especialidad'}
            description="Complete los datos de la especialidad."
            saving={saving}
            onClose={onClose}
        >
            <form onSubmit={handleSubmit(enviar)} className="space-y-4" noValidate>
                <fieldset disabled={saving} className="space-y-4">
                    <Campo id="nombre" label="Nombre" error={errors.nombre}>
                        {(props) => <Input maxLength={100} {...props} {...register('nombre')} />}
                    </Campo>

                    <Campo id="descripcion" label="Descripción (opcional)" error={errors.descripcion}>
                        {(props) => (
                            <Textarea rows={3} maxLength={500} {...props} {...register('descripcion')} />
                        )}
                    </Campo>

                    <FormActions rootError={errors.root} submitting={saving} onCancel={onClose} />
                </fieldset>
            </form>
        </FormDialog>
    )
}
