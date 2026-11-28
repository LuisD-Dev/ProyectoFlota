import { httpClient } from '@/api/httpClient'

export const repuestoService = {
    async search(filtros, options) {
        const result = await httpClient.get('Repuesto/buscar', {
            params: {
                texto: filtros.texto,
                proveedorId: filtros.proveedorId,
                stockBajo: filtros.stockBajo,
                stockDesde: filtros.stockDesde,
                stockHasta: filtros.stockHasta,
                sortBy: filtros.sortBy,
                sortDirection: filtros.sortDirection,
                pageNumber: filtros.page,
                pageSize: filtros.pageSize,
            },
            ...options,
        })

        return {
            items: result.data ?? [],
            page: result.pageNumber ?? filtros.page,
            pageSize: result.pageSize ?? filtros.pageSize,
            totalCount: result.totalRecords ?? 0,
            totalPages: result.totalPages ?? 0,
        }
    },

    async getById(id, options) {
        const result = await httpClient.get(`Repuesto/${id}`, options)
        return result.data
    },

    async create(datos) {
        const result = await httpClient.post('Repuesto', datos)
        return result.data
    },

    update(id, datos) {
        return httpClient.put(`Repuesto/${id}`, datos)
    },

    remove(id) {
        return httpClient.delete(`Repuesto/${id}`)
    },

    // Proveedores del repuesto
    addProveedor(repuestoId, datos) {
        return httpClient.post(`Repuesto/${repuestoId}/proveedores`, datos)
    },

    updateProveedor(repuestoId, proveedorId, datos) {
        return httpClient.put(
            `Repuesto/${repuestoId}/proveedores/${proveedorId}`,
            datos,
        )
    },

    removeProveedor(repuestoId, proveedorId) {
        return httpClient.delete(
            `Repuesto/${repuestoId}/proveedores/${proveedorId}`,
        )
    },
}
