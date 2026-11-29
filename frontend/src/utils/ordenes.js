export const estadosOrden = {
    0: 'Solicitada', 1: 'Diagnosticada', 2: 'Aprobada', 3: 'Rechazada',
    4: 'En ejecución', 5: 'En espera de repuesto', 6: 'Completada', 7: 'Cancelada',
}

export const estadosActivo = {
    0: 'Operativo', 1: 'En mantenimiento', 2: 'Fuera de servicio', 3: 'Dado de baja',
}

export function accionesOrden(estado, rol) {
    if (!['Administrador', 'Coordinador/Técnico'].includes(rol)) return []
    const acciones = {
        0: [{ estado: 1, titulo: 'Diagnosticar' }],
        1: rol === 'Administrador'
            ? [{ estado: 2, titulo: 'Aprobar' }, { estado: 3, titulo: 'Rechazar' }]
            : [],
        2: [{ estado: 4, titulo: 'Iniciar ejecución' }],
        4: [{ estado: 6, titulo: 'Completar orden' }],
        5: [{ estado: 4, titulo: 'Reanudar ejecución' }],
    }
    const disponibles = acciones[estado] ?? []
    return [0, 1, 2, 4, 5].includes(estado)
        ? [...disponibles, { estado: 7, titulo: 'Cancelar orden' }]
        : disponibles
}
