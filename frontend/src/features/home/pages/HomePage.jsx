import { useState } from 'react'
import { Link, useOutletContext } from 'react-router'
import { ArrowRight, ClipboardList, Truck, Package, Layers, Wrench, Tags, Building2, Users, Clock3, CircleCheck, Activity } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useOrdenes } from '@/hooks/useOrdenes'
import { estadosOrden } from '@/utils/ordenes'
import { parseApiUtcDate } from '@/utils/format'

const fechaCorta = new Intl.DateTimeFormat('es-CR', { day: 'numeric', month: 'short', year: 'numeric' })
const catalogos = [
    { ruta: '/categorias', titulo: 'Categorías', Icono: Layers },
    { ruta: '/tecnicos', titulo: 'Técnicos', Icono: Wrench },
    { ruta: '/especialidades', titulo: 'Especialidades', Icono: Tags },
    { ruta: '/repuestos', titulo: 'Repuestos', Icono: Package },
    { ruta: '/proveedores', titulo: 'Proveedores', Icono: Building2 },
]

export default function HomePage() {
    const [fechaActual] = useState(() => new Date())
    const { user } = useOutletContext()
    const { ordenes, loading, error, reload } = useOrdenes()
    const puedeVerCatalogos = ['Administrador', 'Coordinador/Técnico'].includes(user.rol)
    const accesos = [
        { ruta: '/ordenes', titulo: 'Órdenes de mantenimiento', detalle: 'Solicitudes, seguimiento e historial del trabajo.', Icono: ClipboardList },
        { ruta: '/activos', titulo: 'Activos de la flota', detalle: 'Vehículos, equipos y su estado actual.', Icono: Truck },
        ...(puedeVerCatalogos ? [{ ruta: '/alertas-stock', titulo: 'Alertas de inventario', detalle: 'Consultá el stock bajo y los avisos en tiempo real.', Icono: Package }] : []),
    ]
    const resumen = [
        { titulo: 'Por atender', valor: ordenes.filter((o) => [0, 1, 2].includes(o.estadoActual)).length, detalle: 'Solicitadas, diagnosticadas o aprobadas', Icono: Clock3 },
        { titulo: 'En proceso', valor: ordenes.filter((o) => [4, 5].includes(o.estadoActual)).length, detalle: 'En ejecución o en espera de repuesto', Icono: Activity },
        { titulo: 'Completadas', valor: ordenes.filter((o) => o.estadoActual === 6).length, detalle: 'Mantenimientos finalizados', Icono: CircleCheck },
    ]
    const recientes = [...ordenes].sort((a, b) =>
        (parseApiUtcDate(b.fechaSolicitud).getTime() || 0) - (parseApiUtcDate(a.fechaSolicitud).getTime() || 0)
    ).slice(0, 5)

    return (
        <div className="space-y-6">
            <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-5 sm:p-6">
                <div className="min-w-0 space-y-2">
                    <p className="text-sm font-medium text-primary">{fechaCorta.format(fechaActual)}</p>
                    <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Inicio</h1>
                    <p className="wrap-anywhere text-sm text-muted-foreground">Bienvenido, {user.nombreCompleto}. Consultá el estado de la flota y sus mantenimientos.</p>
                </div>
                <Badge variant="outline" className="max-w-full whitespace-normal border-primary/20 bg-primary/5 px-3 py-1.5 text-primary">{user.rol}</Badge>
            </header>

            <section aria-labelledby="resumen-ordenes" className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div><h2 id="resumen-ordenes" className="text-lg font-semibold">Resumen de órdenes</h2><p className="text-sm text-muted-foreground">Información de las órdenes visibles para tu usuario.</p></div>
                    <Button variant="outline" onClick={reload} disabled={loading}>{loading ? 'Actualizando…' : 'Actualizar'}</Button>
                </div>
                {error ? <div role="alert" className="rounded-xl border bg-card p-4 text-sm">No se pudieron cargar las órdenes. <Button variant="link" onClick={reload}>Reintentar</Button></div> :
                    <div className="grid gap-3 sm:grid-cols-3">
                        {resumen.map(({ titulo, valor, detalle, Icono }) => <Card key={titulo} className="gap-3 py-4 shadow-none">
                            <CardContent className="space-y-2 px-4">
                                <div className="flex items-center justify-between gap-2"><p className="text-sm font-medium">{titulo}</p><Icono className="size-4 text-primary" aria-hidden="true" /></div>
                                {loading ? <Skeleton className="h-9 w-16" /> : <p className="text-3xl font-semibold tabular-nums">{valor}</p>}
                                <p className="text-xs leading-relaxed text-muted-foreground">{detalle}</p>
                            </CardContent>
                        </Card>)}
                    </div>}
            </section>

            <section aria-labelledby="accesos-principales" className="space-y-3">
                <h2 id="accesos-principales" className="text-lg font-semibold">Accesos principales</h2>
                <nav aria-label="Accesos a módulos" className={`grid gap-3 ${puedeVerCatalogos ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
                    {accesos.map(({ ruta, titulo, detalle, Icono }) => <Link key={ruta} to={ruta}
                        className="group flex min-w-0 items-start gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-primary/50 hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-primary">
                        <span className="rounded-lg bg-primary/10 p-2.5 text-primary"><Icono className="size-5" aria-hidden="true" /></span>
                        <span className="min-w-0 flex-1"><span className="block font-semibold">{titulo}</span><span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{detalle}</span></span>
                        <ArrowRight className="mt-1 size-4 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
                    </Link>)}
                </nav>
            </section>

            <Card className="gap-0 overflow-hidden py-0 shadow-none">
                <CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-6">
                    <CardTitle id="ordenes-recientes" className="text-lg">Órdenes recientes</CardTitle>
                    <Link to="/ordenes" className="text-sm font-medium text-primary underline-offset-4 hover:underline">Ver todas las órdenes</Link>
                </CardHeader>
                <CardContent className="px-0" aria-labelledby="ordenes-recientes">
                    {loading ? <p role="status" className="p-5">Cargando órdenes…</p> : error ? <p className="p-5 text-sm text-muted-foreground">El listado no está disponible. Reintentá la consulta desde el resumen.</p> : !recientes.length ?
                        <div className="space-y-2 p-6"><p className="font-medium">Todavía no hay órdenes para mostrar.</p><p className="text-sm text-muted-foreground">Entrá a Órdenes para consultar o registrar una solicitud según tu rol.</p></div> :
                        <ul className="divide-y">{recientes.map((orden) => <li key={orden.id}>
                            <Link to={`/ordenes/${orden.id}`} className="flex min-w-0 flex-wrap items-center justify-between gap-3 px-4 py-4 hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-primary sm:px-6">
                                <div className="min-w-0 flex-1 basis-48"><p className="wrap-anywhere text-sm font-semibold text-primary">{orden.codigo}</p><p className="mt-1 text-sm text-muted-foreground">{orden.activoNombre || orden.activoCodigo}</p></div>
                                <div className="flex flex-wrap items-center gap-3"><Badge variant="outline">{estadosOrden[orden.estadoActual] ?? 'Desconocido'}</Badge>
                                    <span className="text-xs text-muted-foreground">{Number.isFinite(parseApiUtcDate(orden.fechaSolicitud).getTime()) ? fechaCorta.format(parseApiUtcDate(orden.fechaSolicitud)) : 'Sin fecha'}</span><ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
                                </div>
                            </Link>
                        </li>)}</ul>}
                </CardContent>
            </Card>

            {puedeVerCatalogos && <section aria-labelledby="catalogos-inicio" className="space-y-3">
                <h2 id="catalogos-inicio" className="text-lg font-semibold">Catálogos y administración</h2>
                <nav aria-label="Accesos a catálogos" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {[...catalogos, ...(user.rol === 'Administrador' ? [{ ruta: '/usuarios', titulo: 'Usuarios', Icono: Users }] : [])].map(({ ruta, titulo, Icono }) =>
                        <Link key={ruta} to={ruta} className="flex min-h-14 items-center gap-2 rounded-xl border bg-card px-3 py-3 text-sm font-medium transition-colors hover:border-primary/50 hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-primary"><Icono className="size-4 shrink-0 text-primary" aria-hidden="true" /><span className="wrap-anywhere">{titulo}</span></Link>)}
                </nav>
            </section>}
        </div>
    )
}
