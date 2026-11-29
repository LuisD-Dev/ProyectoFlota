export function resolveImageUrl(path) {
    if (!path) return ''

    try {
        const apiUrl = new URL(import.meta.env.VITE_API_URL)
        const imageUrl = new URL(path, `${apiUrl.origin}/`)

        return ['http:', 'https:'].includes(imageUrl.protocol)
            ? imageUrl.href
            : ''
    } catch {
        return ''
    }
}

// SQL devuelve las fechas UTC de las órdenes sin información de zona.
export function parseApiUtcDate(value) {
    if (!value) return new Date(Number.NaN)
    const text = String(value)
    const hasTime = text.includes('T')
    const hasZone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(text)
    return new Date(hasTime && !hasZone ? `${text}Z` : text)
}

export function formatEntero(value) {
    return Number(value ?? 0).toLocaleString('es-CR')
}

export function formatDecimal(value) {
    return Number(value ?? 0).toLocaleString('es-CR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })
}

// "2024-05-31" -> "31/05/2024" (sin pasar por Date para evitar desfases de zona horaria)
export function formatFecha(value) {
    if (!value) return '—'

    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value))
    return match ? `${match[3]}/${match[2]}/${match[1]}` : String(value)
}

export function formatFechaHora(value) {
    if (!value) return 'Nunca'

    const fecha = parseApiUtcDate(value)

    return Number.isNaN(fecha.getTime())
        ? String(value)
        : fecha.toLocaleString('es-CR', {
              dateStyle: 'short',
              timeStyle: 'short',
          })
}