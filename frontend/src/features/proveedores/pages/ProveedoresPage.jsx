import { useState } from 'react'
import { useOutletContext } from 'react-router'
import { toast } from 'sonner'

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
import ProveedorFormDialog from '@/features/proveedores/components/ProveedorFormDialog'
import { useApiQuery } from '@/hooks/useApiQuery'
import { proveedorService } from '@/services/proveedorService'
import { getErrorMessage } from '@/utils/apiError'

export default function ProveedoresPage() {
    const { user } = useOutletContext()

    const puedeAdministrar = user.rol === 'Administrador'
    const puedeConsultar =
        puedeAdministrar || user.rol === 'Coordinador/Técnico'

    const { data: proveedores, error, loading, reload } = useApiQuery(
        (options) => proveedorService.getAll(options),
        'proveedores',
        puedeConsultar,
    )

    const [formulario, setFormulario] = useState(null)
    const [eliminar, setEliminar] = useState(null)
    const [eliminando, setEliminando] = useState(false)
    const [errorEliminar, setErrorEliminar] = useState(null)

    function cancelarEliminar() {
        if (eliminando) return
        setEliminar(null)
        setErrorEliminar(null)
    }

    async function confirmarEliminar() {
        if (!eliminar || eliminando) return

        setEliminando(true)
        setErrorEliminar(null)

        try {
            await proveedorService.remove(eliminar.id)
            toast.success('Proveedor eliminado correctamente.')
            setEliminar(null)
            reload()
        } catch (err) {
            setErrorEliminar(getErrorMessage(err))
        } finally {
            setEliminando(false)
        }
    }

    if (!puedeConsultar) {
        return <p role="alert">No tiene permisos para consultar los proveedores.</p>
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold">Proveedores</h1>
                    <p className="text-sm text-muted-foreground">
                        Proveedores de repuestos y sus condiciones.
                    </p>
                </div>

                <div className="flex gap-2">
                    <Button variant="outline" onClick={reload} disabled={loading}>
                        Actualizar
                    </Button>
                    {puedeAdministrar && (
                        <Button onClick={() => setFormulario({ proveedor: null })}>
                            Nuevo proveedor
                        </Button>
                    )}
                </div>
            </div>

            <EstadoConsulta
                data={proveedores}
                error={error}
                onRetry={reload}
                loadingText="Cargando proveedores..."
            />

            {proveedores && !error && (
                proveedores.length === 0 ? (
                    <p>No hay proveedores registrados.</p>
                ) : (
                    <div className={`overflow-x-auto rounded-md border ${loading ? 'opacity-60' : ''}`}>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Nombre</TableHead>
                                    <TableHead>Contacto</TableHead>
                                    <TableHead>Dirección</TableHead>
                                    <TableHead>Condiciones generales</TableHead>
                                    {puedeAdministrar && <TableHead>Acciones</TableHead>}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {proveedores.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell className="font-medium">{item.nombre}</TableCell>
                                        <TableCell className="whitespace-normal">{item.contacto || '—'}</TableCell>
                                        <TableCell className="max-w-xs whitespace-normal">{item.direccion || '—'}</TableCell>
                                        <TableCell className="max-w-xs whitespace-normal">
                                            {item.condicionesGenerales || '—'}
                                        </TableCell>
                                        {puedeAdministrar && (
                                            <TableCell>
                                                <div className="flex gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setFormulario({ proveedor: item })}
                                                    >
                                                        Editar
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="text-destructive"
                                                        onClick={() => {
                                                            setErrorEliminar(null)
                                                            setEliminar(item)
                                                        }}
                                                    >
                                                        Eliminar
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        )}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )
            )}

            {formulario !== null && (
                <ProveedorFormDialog
                    proveedor={formulario.proveedor}
                    onClose={() => setFormulario(null)}
                    onSaved={() => {
                        setFormulario(null)
                        reload()
                    }}
                />
            )}

            <ConfirmDialog
                open={eliminar !== null}
                title="Eliminar proveedor"
                description={
                    eliminar
                        ? `¿Desea eliminar al proveedor "${eliminar.nombre}"? No se puede eliminar si tiene repuestos asociados.`
                        : ''
                }
                confirmText="Eliminar"
                loading={eliminando}
                error={errorEliminar}
                onConfirm={confirmarEliminar}
                onCancel={cancelarEliminar}
            />
        </section>
    )
}
