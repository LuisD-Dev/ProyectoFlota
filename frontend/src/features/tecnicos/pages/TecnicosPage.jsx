import { useState } from 'react'
import { Link, useOutletContext } from 'react-router'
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
import TecnicoFormDialog from '@/features/tecnicos/components/TecnicoFormDialog'
import { useApiQuery } from '@/hooks/useApiQuery'
import { tecnicoService } from '@/services/tecnicoService'
import { getErrorMessage } from '@/utils/apiError'
import { formatDecimal } from '@/utils/format'

export default function TecnicosPage() {
    const { user } = useOutletContext()

    const puedeAdministrar = user.rol === 'Administrador'
    const puedeConsultar =
        puedeAdministrar || user.rol === 'Coordinador/Técnico'

    const { data: tecnicos, error, loading, reload } = useApiQuery(
        (options) => tecnicoService.getAll(options),
        'tecnicos',
        puedeConsultar,
    )

    const [formulario, setFormulario] = useState(null)
    const [tecnicoEliminar, setTecnicoEliminar] = useState(null)
    const [eliminando, setEliminando] = useState(false)
    const [errorEliminar, setErrorEliminar] = useState(null)

    function tecnicoGuardado() {
        setFormulario(null)
        reload()
    }

    function solicitarEliminar(tecnico) {
        setErrorEliminar(null)
        setTecnicoEliminar(tecnico)
    }

    function cancelarEliminar() {
        if (eliminando) return
        setTecnicoEliminar(null)
        setErrorEliminar(null)
    }

    async function eliminar() {
        if (!tecnicoEliminar || eliminando) return

        setEliminando(true)
        setErrorEliminar(null)

        try {
            await tecnicoService.remove(tecnicoEliminar.id)
            toast.success('Técnico eliminado correctamente.')
            setTecnicoEliminar(null)
            reload()
        } catch (err) {
            setErrorEliminar(getErrorMessage(err))
        } finally {
            setEliminando(false)
        }
    }

    if (!puedeConsultar) {
        return (
            <p role="alert">No tiene permisos para consultar los técnicos.</p>
        )
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold">Técnicos</h1>
                    <p className="text-sm text-muted-foreground">
                        Personal de mantenimiento, disponibilidad y tarifas.
                    </p>
                </div>

                <div className="flex gap-2">
                    <Button variant="outline" onClick={reload} disabled={loading}>
                        Actualizar
                    </Button>

                    {puedeAdministrar && (
                        <Button onClick={() => setFormulario({ tecnico: null })}>
                            Nuevo técnico
                        </Button>
                    )}
                </div>
            </div>

            <EstadoConsulta
                data={tecnicos}
                error={error}
                onRetry={reload}
                loadingText="Cargando técnicos..."
            />

            {tecnicos && !error && (
                tecnicos.length === 0 ? (
                    <p>No hay técnicos registrados.</p>
                ) : (
                    <div
                        className={`overflow-x-auto rounded-md border ${loading ? 'opacity-60' : ''}`}
                    >
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Nombre</TableHead>
                                    <TableHead>Identificación</TableHead>
                                    <TableHead>Contacto</TableHead>
                                    <TableHead>Disponibilidad</TableHead>
                                    <TableHead className="text-right">
                                        Tarifa por hora
                                    </TableHead>
                                    <TableHead>Acciones</TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {tecnicos.map((tecnico) => (
                                    <TableRow key={tecnico.id}>
                                        <TableCell className="font-medium">
                                            {tecnico.nombreCompleto}
                                        </TableCell>
                                        <TableCell>{tecnico.identificacion}</TableCell>
                                        <TableCell className="whitespace-normal">
                                            <div>{tecnico.telefono || '—'}</div>
                                            <div className="text-xs text-muted-foreground">
                                                {tecnico.correo || 'Sin correo'}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className={
                                                    tecnico.disponible
                                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                                        : 'border-slate-300 bg-slate-100 text-slate-700'
                                                }
                                            >
                                                {tecnico.disponible
                                                    ? 'Disponible'
                                                    : 'No disponible'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {formatDecimal(tecnico.tarifaPorHora)}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-2">
                                                <Button asChild variant="outline" size="sm">
                                                    <Link to={`/tecnicos/${tecnico.id}`}>
                                                        Ver / especialidades
                                                    </Link>
                                                </Button>

                                                {puedeAdministrar && (
                                                    <>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => setFormulario({ tecnico })}
                                                        >
                                                            Editar
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="text-destructive"
                                                            onClick={() => solicitarEliminar(tecnico)}
                                                        >
                                                            Eliminar
                                                        </Button>
                                                    </>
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

            {formulario !== null && (
                <TecnicoFormDialog
                    tecnico={formulario.tecnico}
                    onClose={() => setFormulario(null)}
                    onSaved={tecnicoGuardado}
                />
            )}

            <ConfirmDialog
                open={tecnicoEliminar !== null}
                title="Eliminar técnico"
                description={
                    tecnicoEliminar
                        ? `¿Desea eliminar al técnico "${tecnicoEliminar.nombreCompleto}"? Si tiene especialidades asociadas, primero debe quitarlas.`
                        : ''
                }
                confirmText="Eliminar"
                loading={eliminando}
                error={errorEliminar}
                onConfirm={eliminar}
                onCancel={cancelarEliminar}
            />
        </section>
    )
}
