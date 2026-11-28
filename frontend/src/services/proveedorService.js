import { httpClient } from '@/api/httpClient'

export const proveedorService = {
    async getAll(options) {
        const result = await httpClient.get('Proveedor', options)
        return result.data ?? []
    },

    async create(datos) {
        const result = await httpClient.post('Proveedor', datos)
        return result.data
    },

    update(id, datos) {
        return httpClient.put(`Proveedor/${id}`, datos)
    },

    remove(id) {
        return httpClient.delete(`Proveedor/${id}`)
    },
}
