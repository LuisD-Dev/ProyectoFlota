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
import EspecialidadFormDialog from '@/features/especialidades/components/EspecialidadFormDialog'
import { useApiQuery } from '@/hooks/useApiQuery'
import { especialidadService } from '@/services/especialidadService'
import { getErrorMessage } from '@/utils/apiError'

export default function EspecialidadesPage() {
    const { user } = useOutletContext()

    const puedeAdministrar = user.rol === 'Administrador'
    const puedeConsultar =
        puedeAdministrar || user.rol === 'Coordinador/Técnico'

    const { data: especialidades, error, loading, reload } = useApiQuery(
        (options) => especialidadService.getAll(options),
        'especialidades',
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
            await especialidadService.remove(eliminar.id)
            toast.success('Especialidad eliminada correctamente.')
            setEliminar(null)
            reload()
        } catch (err) {
            setErrorEliminar(getErrorMessage(err))
        } finally {
            setEliminando(false)
        }
    }

    if (!puedeConsultar) {
        return <p role="alert">No tiene permisos para consultar las especialidades.</p>
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold">Especialidades</h1>
                    <p className="text-sm text-muted-foreground">
                        Catálogo de especialidades que pueden tener los técnicos.
                    </p>
                </div>

                <div className="flex gap-2">
                    <Button variant="outline" onClick={reload} disabled={loading}>
                        Actualizar
                    </Button>
                    {puedeAdministrar && (
                        <Button onClick={() => setFormulario({ especialidad: null })}>
                            Nueva especialidad
                        </Button>
                    )}
                </div>
            </div>

            <EstadoConsulta
                data={especialidades}
                error={error}
                onRetry={reload}
                loadingText="Cargando especialidades..."
            />

            {especialidades && !error && (
                especialidades.length === 0 ? (
                    <p>No hay especialidades registradas.</p>
                ) : (
                    <div className={`overflow-x-auto rounded-md border ${loading ? 'opacity-60' : ''}`}>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Nombre</TableHead>
                                    <TableHead>Descripción</TableHead>
                                    {puedeAdministrar && <TableHead>Acciones</TableHead>}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {especialidades.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell className="font-medium">{item.nombre}</TableCell>
                                        <TableCell className="max-w-md whitespace-normal">
                                            {item.descripcion || 'Sin descripción'}
                                        </TableCell>
                                        {puedeAdministrar && (
                                            <TableCell>
                                                <div className="flex gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setFormulario({ especialidad: item })}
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
                <EspecialidadFormDialog
                    especialidad={formulario.especialidad}
                    onClose={() => setFormulario(null)}
                    onSaved={() => {
                        setFormulario(null)
                        reload()
                    }}
                />
            )}

            <ConfirmDialog
                open={eliminar !== null}
                title="Eliminar especialidad"
                description={
                    eliminar
                        ? `¿Desea eliminar la especialidad "${eliminar.nombre}"? No se puede eliminar si hay técnicos asociados.`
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
