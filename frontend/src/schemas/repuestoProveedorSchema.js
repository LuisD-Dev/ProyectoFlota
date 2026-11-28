import { z } from 'zod'
import { decimalNoNegativo, enteroNoNegativo } from '@/schemas/common'

export const repuestoProveedorSchema = z.object({
    proveedorId: z.string().min(1, 'Seleccioná un proveedor.'),
    precioOfrecido: decimalNoNegativo('El precio ofrecido'),
    tiempoEntregaDias: enteroNoNegativo('El tiempo de entrega'),
})

export const repuestoProveedorEdicionSchema = repuestoProveedorSchema.omit({
    proveedorId: true,
})

export function getRepuestoProveedorDefaultValues(relacion) {
    return {
        proveedorId: relacion ? String(relacion.proveedorId) : '',
        precioOfrecido: String(relacion?.precioOfrecido ?? 0),
        tiempoEntregaDias: String(relacion?.tiempoEntregaDias ?? 0),
    }
}
