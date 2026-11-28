import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'

import { Input } from '@/components/ui/input'
import Campo from '@/components/shared/Campo'
import FormActions from '@/components/shared/FormActions'
import FormDialog from '@/components/shared/FormDialog'
import { repuestoService } from '@/services/repuestoService'
import {
    getRepuestoDefaultValues,
    repuestoSchema,
    toRepuestoRequest,
} from '@/schemas/repuestoSchema'
import { applyServerErrors, getErrorMessage } from '@/utils/apiError'

const CAMPOS = ['codigo', 'nombre', 'unidadMedida', 'stockActual', 'stockMinimo']

export default function RepuestoFormDialog({ repuesto, onClose, onSaved }) {
    const [saving, setSaving] = useState(false)
    const editando = repuesto != null

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(repuestoSchema),
        defaultValues: getRepuestoDefaultValues(repuesto),
    })

    async function enviar(values) {
        setSaving(true)

        try {
            const request = toRepuestoRequest(values)

            if (editando) {
                await repuestoService.update(repuesto.id, request)
                toast.success('Repuesto actualizado correctamente.')
            } else {
                await repuestoService.create(request)
                toast.success('Repuesto registrado correctamente.')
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
            title={editando ? 'Editar repuesto' : 'Nuevo repuesto'}
            description="Complete los datos del repuesto y su inventario."
            saving={saving}
            onClose={onClose}
        >
            <form onSubmit={handleSubmit(enviar)} className="space-y-4" noValidate>
                <fieldset disabled={saving} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Campo id="codigo" label="Código" error={errors.codigo}>
                            {(props) => <Input maxLength={50} {...props} {...register('codigo')} />}
                        </Campo>

                        <Campo id="unidadMedida" label="Unidad de medida" error={errors.unidadMedida}>
                            {(props) => (
                                <Input
                                    maxLength={50}
                                    placeholder="Ejemplo: unidad, litro"
                                    {...props}
                                    {...register('unidadMedida')}
                                />
                            )}
                        </Campo>
                    </div>

                    <Campo id="nombre" label="Nombre" error={errors.nombre}>
                        {(props) => <Input maxLength={150} {...props} {...register('nombre')} />}
                    </Campo>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Campo id="stockActual" label="Stock actual" error={errors.stockActual}>
                            {(props) => (
                                <Input type="number" min={0} step={1} {...props} {...register('stockActual')} />
                            )}
                        </Campo>

                        <Campo
                            id="stockMinimo"
                            label="Stock mínimo"
                            hint="Por debajo de este valor el repuesto se marca con stock bajo."
                            error={errors.stockMinimo}
                        >
                            {(props) => (
                                <Input type="number" min={0} step={1} {...props} {...register('stockMinimo')} />
                            )}
                        </Campo>
                    </div>

                    <FormActions rootError={errors.root} submitting={saving} onCancel={onClose} />
                </fieldset>
            </form>
        </FormDialog>
    )
}
