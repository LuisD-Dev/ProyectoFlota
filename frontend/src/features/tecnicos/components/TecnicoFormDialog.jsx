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
    getTecnicoDefaultValues,
    tecnicoSchema,
    toTecnicoRequest,
} from '@/schemas/tecnicoSchema'
import { applyServerErrors, getErrorMessage } from '@/utils/apiError'

const CAMPOS = [
    'nombreCompleto',
    'identificacion',
    'telefono',
    'correo',
    'disponible',
    'tarifaPorHora',
]

export default function TecnicoFormDialog({ tecnico, onClose, onSaved }) {
    const [saving, setSaving] = useState(false)
    const editando = tecnico != null

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(tecnicoSchema),
        defaultValues: getTecnicoDefaultValues(tecnico),
    })

    async function enviar(values) {
        setSaving(true)

        try {
            const request = toTecnicoRequest(values)

            if (editando) {
                await tecnicoService.update(tecnico.id, request)
                toast.success('Técnico actualizado correctamente.')
            } else {
                await tecnicoService.create(request)
                toast.success('Técnico registrado correctamente.')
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
            title={editando ? 'Editar técnico' : 'Nuevo técnico'}
            description="Complete los datos del técnico."
            saving={saving}
            onClose={onClose}
        >
            <form
                onSubmit={handleSubmit(enviar)}
                className="space-y-4"
                noValidate
            >
                <fieldset disabled={saving} className="space-y-4">
                    <Campo id="nombreCompleto" label="Nombre completo" error={errors.nombreCompleto}>
                        {(props) => (
                            <Input maxLength={150} {...props} {...register('nombreCompleto')} />
                        )}
                    </Campo>

                    <Campo id="identificacion" label="Identificación" error={errors.identificacion}>
                        {(props) => (
                            <Input maxLength={50} {...props} {...register('identificacion')} />
                        )}
                    </Campo>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Campo id="telefono" label="Teléfono (opcional)" error={errors.telefono}>
                            {(props) => (
                                <Input type="tel" maxLength={30} {...props} {...register('telefono')} />
                            )}
                        </Campo>

                        <Campo id="correo" label="Correo (opcional)" error={errors.correo}>
                            {(props) => (
                                <Input type="email" maxLength={254} {...props} {...register('correo')} />
                            )}
                        </Campo>
                    </div>

                    <Campo id="tarifaPorHora" label="Tarifa por hora" error={errors.tarifaPorHora}>
                        {(props) => (
                            <Input type="number" min={0} step="0.01" {...props} {...register('tarifaPorHora')} />
                        )}
                    </Campo>

                    <div className="flex items-center gap-2">
                        <input
                            id="disponible"
                            type="checkbox"
                            className="size-4"
                            {...register('disponible')}
                        />
                        <label htmlFor="disponible" className="text-sm">
                            Técnico disponible para asignaciones
                        </label>
                    </div>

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
