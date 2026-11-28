import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const CLASE_SELECT =
    'h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm'

const TEXTO_VALIDO = /^[\p{L}\p{N} .-]*$/u

/**
 * Filtros del buscador. Se aplican al presionar "Buscar" para no consultar en cada tecla.
 * El padre debe montarlo con `key` para reiniciar el borrador al cambiar la URL.
 */
export default function RepuestosFiltros({ filtros, proveedores, onApply, onClear }) {
    const [borrador, setBorrador] = useState({
        texto: filtros.texto,
        proveedorId: filtros.proveedorId,
        stockBajo: filtros.stockBajo,
        stockDesde: filtros.stockDesde,
        stockHasta: filtros.stockHasta,
        sortBy: filtros.sortBy,
        sortDirection: filtros.sortDirection,
    })
    const [error, setError] = useState(null)

    function cambiar(campo, valor) {
        setBorrador((actual) => ({ ...actual, [campo]: valor }))
    }

    function enviar(event) {
        event.preventDefault()

        const texto = borrador.texto.trim()
        const desde = borrador.stockDesde.trim()
        const hasta = borrador.stockHasta.trim()

        if (texto.length > 150) {
            return setError('El texto no puede superar 150 caracteres.')
        }
        if (!TEXTO_VALIDO.test(texto)) {
            return setError('El texto solo admite letras, números, espacios, punto y guion.')
        }
        if (desde !== '' && Number(desde) < 0) {
            return setError('El stock desde no puede ser negativo.')
        }
        if (hasta !== '' && Number(hasta) < 0) {
            return setError('El stock hasta no puede ser negativo.')
        }
        if (desde !== '' && hasta !== '' && Number(desde) > Number(hasta)) {
            return setError('El stock desde no puede ser mayor que el stock hasta.')
        }

        setError(null)
        onApply({ ...borrador, texto, stockDesde: desde, stockHasta: hasta })
    }

    return (
        <form
            onSubmit={enviar}
            noValidate
            aria-label="Filtros de repuestos"
            className="space-y-4 rounded-md border p-4"
        >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-2 lg:col-span-2">
                    <Label htmlFor="f-texto">Código o nombre</Label>
                    <Input
                        id="f-texto"
                        maxLength={150}
                        value={borrador.texto}
                        onChange={(e) => cambiar('texto', e.target.value)}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="f-proveedor">Proveedor</Label>
                    <select
                        id="f-proveedor"
                        className={CLASE_SELECT}
                        value={borrador.proveedorId}
                        onChange={(e) => cambiar('proveedorId', e.target.value)}
                    >
                        <option value="">Todos</option>
                        {proveedores.map((p) => (
                            <option key={p.id} value={String(p.id)}>
                                {p.nombre}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="f-stockbajo">Estado de stock</Label>
                    <select
                        id="f-stockbajo"
                        className={CLASE_SELECT}
                        value={borrador.stockBajo}
                        onChange={(e) => cambiar('stockBajo', e.target.value)}
                    >
                        <option value="">Todos</option>
                        <option value="true">Solo stock bajo</option>
                        <option value="false">Stock suficiente</option>
                    </select>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="f-desde">Stock desde</Label>
                    <Input
                        id="f-desde"
                        type="number"
                        min={0}
                        value={borrador.stockDesde}
                        onChange={(e) => cambiar('stockDesde', e.target.value)}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="f-hasta">Stock hasta</Label>
                    <Input
                        id="f-hasta"
                        type="number"
                        min={0}
                        value={borrador.stockHasta}
                        onChange={(e) => cambiar('stockHasta', e.target.value)}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="f-orden">Ordenar por</Label>
                    <select
                        id="f-orden"
                        className={CLASE_SELECT}
                        value={borrador.sortBy}
                        onChange={(e) => cambiar('sortBy', e.target.value)}
                    >
                        <option value="nombre">Nombre</option>
                        <option value="codigo">Código</option>
                        <option value="stock">Stock actual</option>
                        <option value="minimo">Stock mínimo</option>
                    </select>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="f-direccion">Dirección</Label>
                    <select
                        id="f-direccion"
                        className={CLASE_SELECT}
                        value={borrador.sortDirection}
                        onChange={(e) => cambiar('sortDirection', e.target.value)}
                    >
                        <option value="asc">Ascendente</option>
                        <option value="desc">Descendente</option>
                    </select>
                </div>
            </div>

            {error && (
                <p role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            )}

            <div className="flex gap-2">
                <Button type="submit">Buscar</Button>
                <Button type="button" variant="outline" onClick={onClear}>
                    Limpiar filtros
                </Button>
            </div>
        </form>
    )
}
