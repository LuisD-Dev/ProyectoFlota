import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Hook genérico de consulta.
 *
 * - queryFn({ signal }) debe devolver una promesa con los datos.
 * - key identifica los parámetros de la consulta (string/número): cuando cambia, se vuelve a consultar.
 * - Mientras recarga conserva los datos anteriores en `data` para evitar parpadeos.
 */
export function useApiQuery(queryFn, key = '', enabled = true) {
    const queryRef = useRef(queryFn)

    // Se declara antes del efecto de consulta para que siempre use la última función.
    useEffect(() => {
        queryRef.current = queryFn
    })

    const [reloadCount, setReloadCount] = useState(0)
    const [resultado, setResultado] = useState({
        token: null,
        data: null,
        error: null,
    })

    const token = `${key}|${reloadCount}`

    useEffect(() => {
        if (!enabled) return

        const controller = new AbortController()

        queryRef
            .current({ signal: controller.signal })
            .then((data) => {
                if (!controller.signal.aborted) {
                    setResultado({ token, data, error: null })
                }
            })
            .catch((error) => {
                if (!controller.signal.aborted) {
                    setResultado((actual) => ({
                        token,
                        data: actual.data,
                        error,
                    }))
                }
            })

        return () => controller.abort()
    }, [enabled, token])

    const loading = enabled && resultado.token !== token

    const reload = useCallback(
        () => setReloadCount((value) => value + 1),
        [],
    )

    return {
        data: enabled ? resultado.data : null,
        error: enabled && !loading ? resultado.error : null,
        loading,
        reload,
    }
}
