import { useState } from 'react'
import { Link, useOutletContext, useSearchParams } from 'react-router'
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
import Paginacion from '@/components/shared/Paginacion'
import RepuestoFormDialog from '@/features/repuestos/components/RepuestoFormDialog'
import RepuestosFiltros from '@/features/repuestos/components/RepuestosFiltros'
import StockBadge from '@/features/repuestos/components/StockBadge'
import { useApiQuery } from '@/hooks/useApiQuery'
import { proveedorService } from '@/services/proveedorService'
import { repuestoService } from '@/services/repuestoService'
import { getErrorMessage } from '@/utils/apiError'
import { formatEntero } from '@/utils/format'

export default function RepuestosPage() {
    const [searchParams, setSearchParams] = useSearchParams()
    const { user } = useOutletContext()

    const puedeAdministrar = user.rol === 'Administrador'
    const puedeConsultar =
        puedeAdministrar || user.rol === 'Coordinador/Técnico'

    const requestedPage = Number(searchParams.get('page') ?? 1)
    const page =
        Number.isInteger(requestedPage) &&
        requestedPage >= 1 &&
        requestedPage <= 2147483647
            ? requestedPage
            : 1

    const filtros = {
        texto: searchParams.get('texto') ?? '',
        proveedorId: searchParams.get('proveedorId') ?? '',
        stockBajo: searchParams.get('stockBajo') ?? '',
        stockDesde: searchParams.get('stockDesde') ?? '',
        stockHasta: searchParams.get('stockHasta') ?? '',
        sortBy: searchParams.get('sortBy') ?? 'nombre',
        sortDirection: searchParams.get('sortDirection') ?? 'asc',
        page,
        pageSize: 10,
    }

    const { data, error, loading, reload } = useApiQuery(
        (options) => repuestoService.search(filtros, options),
        searchParams.toString(),
        puedeConsultar,
    )

    const { data: proveedores } = useApiQuery(
        (options) => proveedorService.getAll(options),
        'proveedores',
        puedeConsultar,
    )

    const [formulario, setFormulario] = useState(null)
    const [eliminar, setEliminar] = useState(null)
    const [eliminando, setEliminando] = useState(false)
    const [errorEliminar, setErrorEliminar] = useState(null)

    function aplicarFiltros(cambios) {
        setSearchParams(() => {
            const next = new URLSearchParams()

            for (const [key, value] of Object.entries(cambios)) {
                if (value !== '' && value != null) next.set(key, String(value))
            }

            return next
        })
    }

    function cambiarPagina(nextPage) {
        setSearchParams((current) => {
            const next = new URLSearchParams(current)
            next.set('page', String(nextPage))
            return next
        })
    }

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
            await repuestoService.remove(eliminar.id)
            toast.success('Repuesto eliminado correctamente.')
            setEliminar(null)
            reload()
        } catch (err) {
            setErrorEliminar(getErrorMessage(err))
        } finally {
            setEliminando(false)
        }
    }

    if (!puedeConsultar) {
        return <p role="alert">No tiene permisos para consultar los repuestos.</p>
    }

    const repuestos = data?.items ?? []

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold">Repuestos</h1>
                    <p className="text-sm text-muted-foreground">
                        Inventario, stock mínimo y proveedores de cada repuesto.
                    </p>
                </div>

                <div className="flex gap-2">
                    <Button variant="outline" onClick={reload} disabled={loading}>
                        Actualizar
                    </Button>
                    {puedeAdministrar && (
                        <Button onClick={() => setFormulario({ repuesto: null })}>
                            Nuevo repuesto
                        </Button>
                    )}
                </div>
            </div>

            <RepuestosFiltros
                key={searchParams.toString()}
                filtros={filtros}
                proveedores={proveedores ?? []}
                onApply={aplicarFiltros}
                onClear={() => setSearchParams(new URLSearchParams())}
            />

            <EstadoConsulta
                data={data}
                error={error}
                onRetry={reload}
                loadingText="Cargando repuestos..."
            />

            {data && !error && (
                repuestos.length === 0 ? (
                    <p>No se encontraron repuestos con esos filtros.</p>
                ) : (
                    <div className={`space-y-4 ${loading ? 'opacity-60' : ''}`}>
                        <div className="overflow-x-auto rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Código</TableHead>
                                        <TableHead>Nombre</TableHead>
                                        <TableHead>Unidad</TableHead>
                                        <TableHead className="text-right">Stock actual</TableHead>
                                        <TableHead className="text-right">Stock mínimo</TableHead>
                                        <TableHead>Faltante</TableHead><TableHead>Estado</TableHead>
                                        <TableHead>Acciones</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {repuestos.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell>{item.codigo}</TableCell>
                                            <TableCell className="font-medium">{item.nombre}</TableCell>
                                            <TableCell>{item.unidadMedida}</TableCell>
                                            <TableCell className="text-right">{formatEntero(item.stockActual)}</TableCell>
                                            <TableCell className="text-right">{formatEntero(item.stockMinimo)}</TableCell>
                                            <TableCell>{formatEntero(item.faltanteStockMinimo)}</TableCell><TableCell><StockBadge repuesto={item} /></TableCell>
                                            <TableCell>
                                                <div className="flex flex-wrap gap-2">
                                                    <Button asChild variant="outline" size="sm">
                                                        <Link to={`/repuestos/${item.id}`}>
                                                            Ver / proveedores
                                                        </Link>
                                                    </Button>
                                                    {puedeAdministrar && (
                                                        <>
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => setFormulario({ repuesto: item })}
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
                                                        </>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        <Paginacion
                            page={data.page}
                            totalPages={data.totalPages}
                            totalCount={data.totalCount}
                            onPageChange={cambiarPagina}
                        />
                    </div>
                )
            )}

            {formulario !== null && (
                <RepuestoFormDialog
                    repuesto={formulario.repuesto}
                    onClose={() => setFormulario(null)}
                    onSaved={() => {
                        setFormulario(null)
                        reload()
                    }}
                />
            )}

            <ConfirmDialog
                open={eliminar !== null}
                title="Eliminar repuesto"
                description={
                    eliminar
                        ? `¿Desea eliminar el repuesto "${eliminar.nombre}"? Si tiene proveedores asociados, primero debe quitarlos.`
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
