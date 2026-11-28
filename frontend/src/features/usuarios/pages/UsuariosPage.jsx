import { useState } from 'react'
import { useOutletContext } from 'react-router'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'

import ConfirmDialog from '@/components/shared/ConfirmDialog'
import EstadoConsulta from '@/components/shared/EstadoConsulta'
import UsuarioDetalleDialog from '@/features/usuarios/components/UsuarioDetalleDialog'
import UsuarioFormDialog from '@/features/usuarios/components/UsuarioFormDialog'
import { useApiQuery } from '@/hooks/useApiQuery'
import { usuarioService } from '@/services/usuarioService'
import { getErrorMessage } from '@/utils/apiError'
import { formatFechaHora } from '@/utils/format'

export default function UsuariosPage() {
    const { user } = useOutletContext()
    const esAdministrador = user.rol === 'Administrador'

    const { data: usuarios, error, loading, reload } = useApiQuery(
        (options) => usuarioService.getAll(options),
        'usuarios',
        esAdministrador,
    )

    const { data: roles, error: errorRoles, reload: recargarRoles } = useApiQuery(
        (options) => usuarioService.getRoles(options),
        'roles',
        esAdministrador,
    )

    const [formulario, setFormulario] = useState(null)
    const [detalleId, setDetalleId] = useState(null)
    const [desactivar, setDesactivar] = useState(null)
    const [desactivando, setDesactivando] = useState(false)
    const [errorDesactivar, setErrorDesactivar] = useState(null)

    const [activar, setActivar] = useState(null)
    const [activando, setActivando] = useState(false)
    const [errorActivar, setErrorActivar] = useState(null)

    function cancelarActivar() {
        if (activando) return
        setActivar(null)
        setErrorActivar(null)
    }

    async function confirmarActivar() {
        if (!activar || activando) return

        setActivando(true)
        setErrorActivar(null)

        try {
            await usuarioService.activar(activar.id)
            toast.success('Usuario activado correctamente.')
            setActivar(null)
            reload()
        } catch (err) {
            setErrorActivar(getErrorMessage(err))
        } finally {
            setActivando(false)
        }
    }

    function cancelarDesactivar() {
        if (desactivando) return
        setDesactivar(null)
        setErrorDesactivar(null)
    }

    async function confirmarDesactivar() {
        if (!desactivar || desactivando) return

        setDesactivando(true)
        setErrorDesactivar(null)

        try {
            await usuarioService.desactivar(desactivar.id)
            toast.success('Usuario desactivado correctamente.')
            setDesactivar(null)
            reload()
        } catch (err) {
            // Incluye la protección del último administrador activo (409).
            setErrorDesactivar(getErrorMessage(err))
        } finally {
            setDesactivando(false)
        }
    }

    if (!esAdministrador) {
        return (
            <p role="alert">
                Solo un administrador puede gestionar usuarios.
            </p>
        )
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold">Usuarios</h1>
                    <p className="text-sm text-muted-foreground">
                        Cuentas de acceso y roles del sistema.
                    </p>
                </div>

                <div className="flex gap-2">
                    <Button variant="outline" onClick={reload} disabled={loading}>
                        Actualizar
                    </Button>
                    <Button
                        onClick={() => setFormulario({ usuario: null })}
                        disabled={!roles}
                    >
                        Nuevo usuario
                    </Button>
                </div>
            </div>

            {errorRoles && (
                <div role="alert" className="space-y-2">
                    <p className="text-destructive">
                        No se pudieron cargar los roles: {getErrorMessage(errorRoles)}
                    </p>
                    <Button variant="outline" onClick={recargarRoles}>
                        Reintentar
                    </Button>
                </div>
            )}

            <EstadoConsulta
                data={usuarios}
                error={error}
                onRetry={reload}
                loadingText="Cargando usuarios..."
            />

            {usuarios && !error && (
                usuarios.length === 0 ? (
                    <p>No hay usuarios registrados.</p>
                ) : (
                    <div className={`overflow-x-auto rounded-md border ${loading ? 'opacity-60' : ''}`}>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Login</TableHead>
                                    <TableHead>Nombre</TableHead>
                                    <TableHead>Correo</TableHead>
                                    <TableHead>Rol</TableHead>
                                    <TableHead>Estado</TableHead>
                                    <TableHead>Último acceso</TableHead>
                                    <TableHead>Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {usuarios.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell className="font-medium">{item.login}</TableCell>
                                        <TableCell>{item.nombreCompleto}</TableCell>
                                        <TableCell>{item.correo}</TableCell>
                                        <TableCell>{item.rol}</TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className={
                                                    item.activo
                                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                                        : 'border-slate-300 bg-slate-100 text-slate-700'
                                                }
                                            >
                                                {item.activo ? 'Activo' : 'Inactivo'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{formatFechaHora(item.ultimoAccesoUtc)}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setDetalleId(item.id)}
                                                >
                                                    Consultar
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    disabled={!roles}
                                                    onClick={() => setFormulario({ usuario: item })}
                                                >
                                                    Editar
                                                </Button>
                                                {!item.activo && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="border-emerald-300 text-emerald-800"
                                                        onClick={() => {
                                                            setErrorActivar(null)
                                                            setActivar(item)
                                                        }}
                                                    >
                                                        Activar
                                                    </Button>
                                                )}
                                                {item.activo && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="text-destructive"
                                                        onClick={() => {
                                                            setErrorDesactivar(null)
                                                            setDesactivar(item)
                                                        }}
                                                    >
                                                        Desactivar
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )
            )}

            {formulario !== null && roles && (
                <UsuarioFormDialog
                    usuario={formulario.usuario}
                    roles={roles}
                    onClose={() => setFormulario(null)}
                    onSaved={() => {
                        setFormulario(null)
                        reload()
                    }}
                />
            )}

            {detalleId !== null && (
                <UsuarioDetalleDialog
                    usuarioId={detalleId}
                    onClose={() => setDetalleId(null)}
                />
            )}

            <ConfirmDialog
                open={activar !== null}
                title="Activar usuario"
                description={
                    activar
                        ? `¿Desea volver a activar al usuario "${activar.login}"? Podrá iniciar sesión nuevamente.`
                        : ''
                }
                confirmText="Activar"
                loading={activando}
                error={errorActivar}
                onConfirm={confirmarActivar}
                onCancel={cancelarActivar}
            />

            <ConfirmDialog
                open={desactivar !== null}
                title="Desactivar usuario"
                description={
                    desactivar
                        ? `¿Desea desactivar al usuario "${desactivar.login}"? No podrá iniciar sesión y su sesión activa se cerrará.`
                        : ''
                }
                confirmText="Desactivar"
                loading={desactivando}
                error={errorDesactivar}
                onConfirm={confirmarDesactivar}
                onCancel={cancelarDesactivar}
            />
        </section>
    )
}
