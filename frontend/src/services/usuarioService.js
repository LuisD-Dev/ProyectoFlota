import { httpClient } from '@/api/httpClient'

export const usuarioService = {
    async getAll(filtros = {}, options) {
        const result = await httpClient.get('Usuario', {
            ...options,
            params: { rol: filtros.rol, activo: filtros.activo },
        })
        return result.data ?? []
    },

    async getById(id, options) {
        const result = await httpClient.get(`Usuario/${id}`, options)
        return result.data
    },

    async getRoles(options) {
        const result = await httpClient.get('Usuario/roles', options)
        return result.data ?? []
    },

    async create(datos) {
        const result = await httpClient.post('Usuario', datos)
        return result.data
    },

    update(id, datos) {
        return httpClient.put(`Usuario/${id}`, datos)
    },

    activar(id) {
        return httpClient.patch(`Usuario/${id}/activar`)
    },

    // Desactivación lógica: el usuario no se borra, queda inactivo.
    desactivar(id) {
        return httpClient.delete(`Usuario/${id}`)
    },
}
