import { httpClient } from '@/api/httpClient'

export const tecnicoService = {
    async getAll(options) {
        const result = await httpClient.get('Tecnico', options)
        return result.data ?? []
    },

    async getById(id, options) {
        const result = await httpClient.get(`Tecnico/${id}`, options)
        return result.data
    },

    async create(datos) {
        const result = await httpClient.post('Tecnico', datos)
        return result.data
    },

    update(id, datos) {
        return httpClient.put(`Tecnico/${id}`, datos)
    },

    remove(id) {
        return httpClient.delete(`Tecnico/${id}`)
    },

    // Especialidades del técnico
    async getEspecialidades(tecnicoId, options) {
        const result = await httpClient.get(
            `Tecnico/${tecnicoId}/especialidades`,
            options,
        )
        return result.data ?? []
    },

    addEspecialidad(tecnicoId, datos) {
        return httpClient.post(`Tecnico/${tecnicoId}/especialidades`, datos)
    },

    updateEspecialidad(tecnicoId, especialidadId, datos) {
        return httpClient.put(
            `Tecnico/${tecnicoId}/especialidades/${especialidadId}`,
            datos,
        )
    },

    removeEspecialidad(tecnicoId, especialidadId) {
        return httpClient.delete(
            `Tecnico/${tecnicoId}/especialidades/${especialidadId}`,
        )
    },
}
