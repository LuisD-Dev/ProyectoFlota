import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'

import { Input } from '@/components/ui/input'
import Campo from '@/components/shared/Campo'
import FormActions from '@/components/shared/FormActions'
import FormDialog from '@/components/shared/FormDialog'
import { usuarioService } from '@/services/usuarioService'
import {
    getUsuarioDefaultValues,
    toUsuarioRequest,
    usuarioCreacionSchema,
    usuarioEdicionSchema,
} from '@/schemas/usuarioSchema'
import { applyServerErrors, getErrorMessage } from '@/utils/apiError'

const CAMPOS = ['login', 'nombreCompleto', 'correo', 'rolId', 'password']

export default function UsuarioFormDialog({ usuario, roles, onClose, onSaved }) {
    const [saving, setSaving] = useState(false)
    const editando = usuario != null

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(editando ? usuarioEdicionSchema : usuarioCreacionSchema),
        defaultValues: getUsuarioDefaultValues(usuario),
    })

    async function enviar(values) {
        setSaving(true)

        try {
            const request = toUsuarioRequest(values, { incluirPassword: !editando })

            if (editando) {
                await usuarioService.update(usuario.id, request)
                toast.success('Usuario actualizado correctamente.')
            } else {
                await usuarioService.create(request)
                toast.success('Usuario creado correctamente.')
            }

            onSaved()
        } catch (error) {
            if (!applyServerErrors(error, setError, CAMPOS)) {
                // Incluye 409: login/correo duplicado o último administrador activo.
                setError('root', { message: getErrorMessage(error) })
            }
        } finally {
            setSaving(false)
        }
    }

    return (
        <FormDialog
            title={editando ? 'Editar usuario' : 'Nuevo usuario'}
            description={
                editando
                    ? 'Si cambia el login o el rol, la sesión activa del usuario se cerrará.'
                    : 'Complete los datos de acceso del usuario.'
            }
            saving={saving}
            onClose={onClose}
        >
            <form onSubmit={handleSubmit(enviar)} className="space-y-4" noValidate>
                <fieldset disabled={saving} className="space-y-4">
                    <Campo id="login" label="Login" error={errors.login}>
                        {(props) => (
                            <Input maxLength={50} autoComplete="off" {...props} {...register('login')} />
                        )}
                    </Campo>

                    <Campo id="nombreCompleto" label="Nombre completo" error={errors.nombreCompleto}>
                        {(props) => <Input maxLength={150} {...props} {...register('nombreCompleto')} />}
                    </Campo>

                    <Campo id="correo" label="Correo" error={errors.correo}>
                        {(props) => <Input type="email" maxLength={150} {...props} {...register('correo')} />}
                    </Campo>

                    <Campo id="rolId" label="Rol" error={errors.rolId}>
                        {(props) => (
                            <select
                                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                                {...props}
                                {...register('rolId')}
                            >
                                <option value="">Seleccione un rol</option>
                                {roles.map((rol) => (
                                    <option key={rol.id} value={String(rol.id)}>
                                        {rol.nombre}
                                    </option>
                                ))}
                            </select>
                        )}
                    </Campo>

                    {!editando && (
                        <Campo
                            id="password"
                            label="Contraseña inicial"
                            hint="Al menos 12 caracteres y máximo 72 bytes UTF-8."
                            error={errors.password}
                        >
                            {(props) => (
                                <Input
                                    type="password"
                                    autoComplete="new-password"
                                    {...props}
                                    {...register('password')}
                                />
                            )}
                        </Campo>
                    )}

                    <FormActions rootError={errors.root} submitting={saving} onCancel={onClose} />
                </fieldset>
            </form>
        </FormDialog>
    )
}
