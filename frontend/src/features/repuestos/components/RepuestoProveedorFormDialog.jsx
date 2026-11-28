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
    getRepuestoProveedorDefaultValues,
    repuestoProveedorEdicionSchema,
    repuestoProveedorSchema,
} from '@/schemas/repuestoProveedorSchema'
import { applyServerErrors, getErrorMessage } from '@/utils/apiError'

const CAMPOS = ['proveedorId', 'precioOfrecido', 'tiempoEntregaDias']

export default function RepuestoProveedorFormDialog({
    repuestoId,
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
            editando ? repuestoProveedorEdicionSchema : repuestoProveedorSchema,
        ),
        defaultValues: getRepuestoProveedorDefaultValues(relacion),
    })

    async function enviar(values) {
        setSaving(true)

        try {
            const datos = {
                precioOfrecido: values.precioOfrecido,
                tiempoEntregaDias: values.tiempoEntregaDias,
            }

            if (editando) {
                await repuestoService.updateProveedor(repuestoId, relacion.proveedorId, datos)
                toast.success('Condiciones del proveedor actualizadas.')
            } else {
                await repuestoService.addProveedor(repuestoId, {
                    proveedorId: Number(values.proveedorId),
                    ...datos,
                })
                toast.success('Proveedor agregado al repuesto.')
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
                    ? `Editar condiciones: ${relacion.nombre}`
                    : 'Agregar proveedor'
            }
            description="Indique el precio ofrecido y el tiempo de entrega."
            saving={saving}
            onClose={onClose}
        >
            <form onSubmit={handleSubmit(enviar)} className="space-y-4" noValidate>
                <fieldset disabled={saving} className="space-y-4">
                    {!editando && (
                        <Campo id="proveedorId" label="Proveedor" error={errors.proveedorId}>
                            {(props) => (
                                <select
                                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                                    {...props}
                                    {...register('proveedorId')}
                                >
                                    <option value="">Seleccione un proveedor</option>
                                    {disponibles.map((item) => (
                                        <option key={item.id} value={String(item.id)}>
                                            {item.nombre}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </Campo>
                    )}

                    <Campo id="precioOfrecido" label="Precio ofrecido" error={errors.precioOfrecido}>
                        {(props) => (
                            <Input type="number" min={0} step="0.01" {...props} {...register('precioOfrecido')} />
                        )}
                    </Campo>

                    <Campo id="tiempoEntregaDias" label="Tiempo de entrega (días)" error={errors.tiempoEntregaDias}>
                        {(props) => (
                            <Input type="number" min={0} step={1} {...props} {...register('tiempoEntregaDias')} />
                        )}
                    </Campo>

                    <FormActions rootError={errors.root} submitting={saving} onCancel={onClose} />
                </fieldset>
            </form>
        </FormDialog>
    )
}
