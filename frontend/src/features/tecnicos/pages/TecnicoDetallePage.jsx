import { useState } from 'react'
import { Link, useOutletContext, useParams } from 'react-router'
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
import TecnicoEspecialidadFormDialog from '@/features/tecnicos/components/TecnicoEspecialidadFormDialog'
import { useApiQuery } from '@/hooks/useApiQuery'
import { especialidadService } from '@/services/especialidadService'
import { tecnicoService } from '@/services/tecnicoService'
import { getErrorMessage } from '@/utils/apiError'
import { formatDecimal, formatFecha } from '@/utils/format'

function Dato({ etiqueta, children }) {
    return (
        <div>
            <dt className="text-sm text-muted-foreground">{etiqueta}</dt>
            <dd className="font-medium">{children}</dd>
        </div>
    )
}

export default function TecnicoDetallePage() {
    const { id } = useParams()
    const { user } = useOutletContext()

    const puedeAdministrar = user.rol === 'Administrador'
    const puedeConsultar =
        puedeAdministrar || user.rol === 'Coordinador/Técnico'

    const { data: tecnico, error, loading, reload } = useApiQuery(
        (options) => tecnicoService.getById(id, options),
        `tecnico-${id}`,
        puedeConsultar,
    )

    // Catálogo para poder agregar (solo lo necesita el administrador).
    const { data: catalogo } = useApiQuery(
        (options) => especialidadService.getAll(options),
        'especialidades',
        puedeAdministrar,
    )

    const [formulario, setFormulario] = useState(null)
    const [relacionQuitar, setRelacionQuitar] = useState(null)
    const [quitando, setQuitando] = useState(false)
    const [errorQuitar, setErrorQuitar] = useState(null)

    const especialidades = tecnico?.especialidades ?? []
    const asignadas = new Set(especialidades.map((e) => e.especialidadId))
    const disponibles = (catalogo ?? []).filter((e) => !asignadas.has(e.id))

    function guardada() {
        setFormulario(null)
        reload()
    }

    function cancelarQuitar() {
        if (quitando) return
        setRelacionQuitar(null)
        setErrorQuitar(null)
    }

    async function quitar() {
        if (!relacionQuitar || quitando) return

        setQuitando(true)
        setErrorQuitar(null)

        try {
            await tecnicoService.removeEspecialidad(
                tecnico.id,
                relacionQuitar.especialidadId,
            )
            toast.success('Especialidad quitada del técnico.')
            setRelacionQuitar(null)
            reload()
        } catch (err) {
            setErrorQuitar(getErrorMessage(err))
        } finally {
            setQuitando(false)
        }
    }

    if (!puedeConsultar) {
        return <p role="alert">No tiene permisos para consultar técnicos.</p>
    }

    return (
        <section className="space-y-6">
            <Link to="/tecnicos" className="text-sm underline">
                ← Volver a técnicos
            </Link>

            <EstadoConsulta
                data={tecnico}
                error={error}
                onRetry={reload}
                loadingText="Cargando técnico..."
            />

            {tecnico && !error && (
                <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h1 className="text-2xl font-semibold">
                            {tecnico.nombreCompleto}
                        </h1>
                        <Badge
                            variant="outline"
                            className={
                                tecnico.disponible
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                    : 'border-slate-300 bg-slate-100 text-slate-700'
                            }
                        >
                            {tecnico.disponible ? 'Disponible' : 'No disponible'}
                        </Badge>
                    </div>

                    <dl className="grid gap-4 rounded-md border p-4 sm:grid-cols-2 lg:grid-cols-4">
                        <Dato etiqueta="Identificación">{tecnico.identificacion}</Dato>
                        <Dato etiqueta="Teléfono">{tecnico.telefono || '—'}</Dato>
                        <Dato etiqueta="Correo">{tecnico.correo || '—'}</Dato>
                        <Dato etiqueta="Tarifa por hora">
                            {formatDecimal(tecnico.tarifaPorHora)}
                        </Dato>
                    </dl>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-xl font-semibold">
                            Especialidades ({especialidades.length})
                        </h2>

                        {puedeAdministrar && (
                            <Button
                                onClick={() => setFormulario({ relacion: null })}
                                disabled={disponibles.length === 0}
                            >
                                Agregar especialidad
                            </Button>
                        )}
                    </div>

                    {puedeAdministrar && catalogo && disponibles.length === 0 && (
                        <p className="text-sm text-muted-foreground">
                            No hay más especialidades disponibles para asignar.
                        </p>
                    )}

                    {especialidades.length === 0 ? (
                        <p>Este técnico no tiene especialidades asociadas.</p>
                    ) : (
                        <div
                            className={`overflow-x-auto rounded-md border ${loading ? 'opacity-60' : ''}`}
                        >
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Especialidad</TableHead>
                                        <TableHead>Nivel de certificación</TableHead>
                                        <TableHead>Fecha de obtención</TableHead>
                                        <TableHead className="text-right">Antigüedad</TableHead>
                                        {puedeAdministrar && <TableHead>Acciones</TableHead>}
                                    </TableRow>
                                </TableHeader>

                                <TableBody>
                                    {especialidades.map((item) => (
                                        <TableRow key={item.especialidadId}>
                                            <TableCell className="font-medium">
                                                {item.nombre}
                                            </TableCell>
                                            <TableCell>{item.nivelCertificacion}</TableCell>
                                            <TableCell>{formatFecha(item.fechaObtencion)}</TableCell>
                                            <TableCell className="text-right">
                                                {item.antiguedadAnios ?? 0} años
                                            </TableCell>
                                            {puedeAdministrar && (
                                                <TableCell>
                                                    <div className="flex gap-2">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => setFormulario({ relacion: item })}
                                                        >
                                                            Editar
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="text-destructive"
                                                            onClick={() => {
                                                                setErrorQuitar(null)
                                                                setRelacionQuitar(item)
                                                            }}
                                                        >
                                                            Quitar
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            )}
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </>
            )}

            {formulario !== null && tecnico && (
                <TecnicoEspecialidadFormDialog
                    tecnicoId={tecnico.id}
                    relacion={formulario.relacion}
                    disponibles={disponibles}
                    onClose={() => setFormulario(null)}
                    onSaved={guardada}
                />
            )}

            <ConfirmDialog
                open={relacionQuitar !== null}
                title="Quitar especialidad"
                description={
                    relacionQuitar
                        ? `¿Desea quitar la especialidad "${relacionQuitar.nombre}" de este técnico?`
                        : ''
                }
                confirmText="Quitar"
                loading={quitando}
                error={errorQuitar}
                onConfirm={quitar}
                onCancel={cancelarQuitar}
            />
        </section>
    )
}
