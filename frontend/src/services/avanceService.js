import { httpClient } from "@/api/httpClient";
const consultar = async (ruta, options) =>
  (await httpClient.get(ruta, options)).data;
export const avanceService = {
  evaluar: (options) => consultar("Preventivo", options),
  preventivo: (id, options) => consultar(`Activo/${id}/preventivo`, options),
  lecturas: (id, options) => consultar(`Activo/${id}/lecturas`, options),
  lectura: (id, kilometraje) =>
    httpClient.post(`Activo/${id}/lecturas`, { kilometraje }),
  regla: (id, datos) => httpClient.put(`Activo/${id}/regla-preventiva`, datos),
  generar: (id) => httpClient.post(`Preventivo/${id}/generar`, {}),
  scoring: (id, options) => consultar(`Repuesto/${id}/scoring`, options),
  entrada: (id, datos) => httpClient.post(`Repuesto/${id}/entradas`, datos),
  elegibles: (id, options) =>
    consultar(`OrdenMantenimiento/${id}/tecnicos-elegibles`, options),
  dashboard: (filtros, options) =>
    consultar("Reportes/dashboard", { ...options, params: filtros }),
  costos: (id, options) => consultar(`Reportes/ordenes/${id}/costos`, options),
};
