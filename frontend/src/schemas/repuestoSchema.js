import { z } from 'zod'
import { enteroNoNegativo, textoObligatorio } from '@/schemas/common'

export const repuestoSchema = z.object({
    codigo: textoObligatorio('El código', 50),
    nombre: textoObligatorio('El nombre', 150),
    unidadMedida: textoObligatorio('La unidad de medida', 50),
    stockActual: enteroNoNegativo('El stock actual'),
    stockMinimo: enteroNoNegativo('El stock mínimo'),
})

export function getRepuestoDefaultValues(repuesto) {
    return {
        codigo: repuesto?.codigo ?? '',
        nombre: repuesto?.nombre ?? '',
        unidadMedida: repuesto?.unidadMedida ?? '',
        stockActual: String(repuesto?.stockActual ?? 0),
        stockMinimo: String(repuesto?.stockMinimo ?? 0),
    }
}

export function toRepuestoRequest(values) {
    return { ...values }
}

// Misma regla que el backend.
export function esStockBajo(repuesto) {
    return repuesto.stockActual < repuesto.stockMinimo
}
