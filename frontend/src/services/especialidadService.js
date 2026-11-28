import { httpClient } from '@/api/httpClient'

export const especialidadService = {
    async getAll(options) {
        const result = await httpClient.get('Especialidad', options)
        return result.data ?? []
    },

    async create(datos) {
        const result = await httpClient.post('Especialidad', datos)
        return result.data
    },

    update(id, datos) {
        return httpClient.put(`Especialidad/${id}`, datos)
    },

    remove(id) {
        return httpClient.delete(`Especialidad/${id}`)
    },
}
