import { useState } from 'react'
import { Link, useOutletContext, useParams } from 'react-router'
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
import RepuestoProveedorFormDialog from '@/features/repuestos/components/RepuestoProveedorFormDialog'
import StockBadge from '@/features/repuestos/components/StockBadge'
import { useApiQuery } from '@/hooks/useApiQuery'
import { proveedorService } from '@/services/proveedorService'
import { repuestoService } from '@/services/repuestoService'
import { getErrorMessage } from '@/utils/apiError'
import { formatDecimal, formatEntero } from '@/utils/format'

function Dato({ etiqueta, children }) {
    return (
        <div>
            <dt className="text-sm text-muted-foreground">{etiqueta}</dt>
            <dd className="text-lg font-medium">{children}</dd>
        </div>
    )
}

export default function RepuestoDetallePage() {
    const { id } = useParams()
    const { user } = useOutletContext()

    const puedeAdministrar = user.rol === 'Administrador'
    const puedeConsultar =
        puedeAdministrar || user.rol === 'Coordinador/Técnico'

    const { data: repuesto, error, loading, reload } = useApiQuery(
        (options) => repuestoService.getById(id, options),
        `repuesto-${id}`,
        puedeConsultar,
    )

    const { data: catalogo } = useApiQuery(
        (options) => proveedorService.getAll(options),
        'proveedores',
        puedeAdministrar,
    )

    const [formulario, setFormulario] = useState(null)
    const [relacionQuitar, setRelacionQuitar] = useState(null)
    const [quitando, setQuitando] = useState(false)
    const [errorQuitar, setErrorQuitar] = useState(null)

    const proveedores = repuesto?.proveedores ?? []
    const asignados = new Set(proveedores.map((p) => p.proveedorId))
    const disponibles = (catalogo ?? []).filter((p) => !asignados.has(p.id))

    const faltante = repuesto
        ? Math.max(0, repuesto.stockMinimo - repuesto.stockActual)
        : 0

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
            await repuestoService.removeProveedor(repuesto.id, relacionQuitar.proveedorId)
            toast.success('Proveedor quitado del repuesto.')
            setRelacionQuitar(null)
            reload()
        } catch (err) {
            setErrorQuitar(getErrorMessage(err))
        } finally {
            setQuitando(false)
        }
    }

    if (!puedeConsultar) {
        return <p role="alert">No tiene permisos para consultar repuestos.</p>
    }

    return (
        <section className="space-y-6">
            <Link to="/repuestos" className="text-sm underline">
                ← Volver a repuestos
            </Link>

            <EstadoConsulta
                data={repuesto}
                error={error}
                onRetry={reload}
                loadingText="Cargando repuesto..."
            />

            {repuesto && !error && (
                <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h1 className="text-2xl font-semibold">{repuesto.nombre}</h1>
                            <p className="text-sm text-muted-foreground">
                                Código {repuesto.codigo} · Unidad: {repuesto.unidadMedida}
                            </p>
                        </div>
                        <StockBadge repuesto={repuesto} />
                    </div>

                    <dl className="grid gap-4 rounded-md border p-4 sm:grid-cols-3">
                        <Dato etiqueta="Stock actual">{formatEntero(repuesto.stockActual)}</Dato>
                        <Dato etiqueta="Stock mínimo">{formatEntero(repuesto.stockMinimo)}</Dato>
                        <Dato etiqueta="Faltante para el mínimo">{formatEntero(faltante)}</Dato>
                    </dl>

                    {faltante > 0 && (
                        <p role="status" className="text-sm text-red-800">
                            El stock actual está por debajo del mínimo: faltan{' '}
                            {formatEntero(faltante)} {repuesto.unidadMedida} para alcanzarlo.
                        </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-xl font-semibold">
                            Proveedores ({proveedores.length})
                        </h2>

                        {puedeAdministrar && (
                            <Button
                                onClick={() => setFormulario({ relacion: null })}
                                disabled={disponibles.length === 0}
                            >
                                Agregar proveedor
                            </Button>
                        )}
                    </div>

                    {puedeAdministrar && catalogo && disponibles.length === 0 && (
                        <p className="text-sm text-muted-foreground">
                            No hay más proveedores disponibles para asociar.
                        </p>
                    )}

                    {proveedores.length === 0 ? (
                        <p>Este repuesto no tiene proveedores asociados.</p>
                    ) : (
                        <div className={`overflow-x-auto rounded-md border ${loading ? 'opacity-60' : ''}`}>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Proveedor</TableHead>
                                        <TableHead className="text-right">Precio ofrecido</TableHead>
                                        <TableHead className="text-right">Tiempo de entrega</TableHead>
                                        {puedeAdministrar && <TableHead>Acciones</TableHead>}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {proveedores.map((item) => (
                                        <TableRow key={item.proveedorId}>
                                            <TableCell className="font-medium">{item.nombre}</TableCell>
                                            <TableCell className="text-right">
                                                {formatDecimal(item.precioOfrecido)}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                {item.tiempoEntregaDias} {item.tiempoEntregaDias === 1 ? 'día' : 'días'}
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

            {formulario !== null && repuesto && (
                <RepuestoProveedorFormDialog
                    repuestoId={repuesto.id}
                    relacion={formulario.relacion}
                    disponibles={disponibles}
                    onClose={() => setFormulario(null)}
                    onSaved={() => {
                        setFormulario(null)
                        reload()
                    }}
                />
            )}

            <ConfirmDialog
                open={relacionQuitar !== null}
                title="Quitar proveedor"
                description={
                    relacionQuitar
                        ? `¿Desea quitar a "${relacionQuitar.nombre}" como proveedor de este repuesto?`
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
