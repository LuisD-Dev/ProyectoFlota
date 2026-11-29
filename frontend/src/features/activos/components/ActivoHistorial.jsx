import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import HistorialEstados from '@/components/shared/HistorialEstados'
import { useApiQuery } from '@/hooks/useApiQuery'
import { ordenProcesoService } from '@/services/ordenProcesoService'
import { estadosActivo } from '@/utils/ordenes'
import { getErrorMessage } from '@/utils/apiError'

export default function ActivoHistorial({ activoId }) {
    const { data, loading, error, reload } = useApiQuery(
        (options) => ordenProcesoService.getHistorialActivo(activoId, options), String(activoId),
    )
    return <Card><CardHeader><CardTitle>Historial del activo</CardTitle></CardHeader><CardContent>
        {loading ? <p role="status">Cargando historial...</p> : error ? <div role="alert">
            <p>{getErrorMessage(error)}</p><Button variant="outline" onClick={reload}>Reintentar historial</Button>
        </div> : <HistorialEstados items={data ?? []} estados={estadosActivo} />}
    </CardContent></Card>
}
