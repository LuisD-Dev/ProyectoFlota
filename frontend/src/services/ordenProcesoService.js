import { httpClient } from "@/api/httpClient";

export const ordenProcesoService = {
  historialPagina: (id, activo, page, options) =>
    httpClient.get(
      `${activo ? "Activo" : "OrdenMantenimiento"}/${id}/historial/paginado`,
      { ...options, params: { pageNumber: page, pageSize: 10 } },
    ),
  async getDetalle(id, options) {
    const [tecnicos, repuestos] = await Promise.all([
      httpClient.get(`OrdenMantenimiento/${id}/tecnicos`, options),
      httpClient.get(`OrdenMantenimiento/${id}/repuestos`, options),
    ]);
    return {
      tecnicos: tecnicos.data ?? [],
      repuestos: repuestos.data ?? [],
    };
  },
  cambiarEstado(id, datos) {
    return httpClient.patch(`OrdenMantenimiento/${id}/estado`, datos);
  },
  asignarTecnico(id, datos) {
    return httpClient.post(`OrdenMantenimiento/${id}/tecnicos`, datos);
  },
  registrarRepuestos(id, repuestos) {
    return httpClient.post(`OrdenMantenimiento/${id}/repuestos`, { repuestos });
  },
  async getHistorialActivo(id, options) {
    const result = await httpClient.get(`Activo/${id}/historial`, options);
    return result.data ?? [];
  },
};
