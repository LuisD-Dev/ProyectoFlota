import { CircleAlert, CircleCheck } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { esStockBajo } from '@/schemas/repuestoSchema'

/** Indica si el stock está por debajo del mínimo (texto + icono, no solo color). */
export default function StockBadge({ repuesto }) {
    return esStockBajo(repuesto) ? (
        <Badge
            variant="outline"
            className="border-red-200 bg-red-50 text-red-800"
        >
            <CircleAlert aria-hidden="true" />
            Stock bajo
        </Badge>
    ) : (
        <Badge
            variant="outline"
            className="border-emerald-200 bg-emerald-50 text-emerald-800"
        >
            <CircleCheck aria-hidden="true" />
            Stock suficiente
        </Badge>
    )
}
