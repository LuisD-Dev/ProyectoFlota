import { Button } from '@/components/ui/button'
import { getErrorMessage } from '@/utils/apiError'

/**
 * Muestra "cargando" o el error (con Reintentar) de una consulta.
 * Devuelve null cuando hay datos listos para mostrar.
 */
export default function EstadoConsulta({
    data,
    error,
    onRetry,
    loadingText = 'Cargando...',
}) {
    if (error) {
        return (
            <div role="alert" className="space-y-3">
                <p className="text-destructive">{getErrorMessage(error)}</p>
                <Button variant="outline" onClick={onRetry}>
                    Reintentar
                </Button>
            </div>
        )
    }

    if (data === null || data === undefined) {
        return <p role="status">{loadingText}</p>
    }

    return null
}
