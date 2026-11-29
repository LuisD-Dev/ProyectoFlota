import { httpClient } from '@/api/httpClient'

export const ordenProcesoService = {
    async getDetalle(id, options) {
        const [tecnicos, repuestos, historial] = await Promise.all([
            httpClient.get(`OrdenMantenimiento/${id}/tecnicos`, options),
            httpClient.get(`OrdenMantenimiento/${id}/repuestos`, options),
            httpClient.get(`OrdenMantenimiento/${id}/historial`, options),
        ])
        return {
            tecnicos: tecnicos.data ?? [],
            repuestos: repuestos.data ?? [],
            historial: historial.data ?? [],
        }
    },
    cambiarEstado(id, datos) {
        return httpClient.patch(`OrdenMantenimiento/${id}/estado`, datos)
    },
    asignarTecnico(id, datos) {
        return httpClient.post(`OrdenMantenimiento/${id}/tecnicos`, datos)
    },
    registrarRepuestos(id, repuestos) {
        return httpClient.post(`OrdenMantenimiento/${id}/repuestos`, { repuestos })
    },
    async getHistorialActivo(id, options) {
        const result = await httpClient.get(`Activo/${id}/historial`, options)
        return result.data ?? []
    },
}
