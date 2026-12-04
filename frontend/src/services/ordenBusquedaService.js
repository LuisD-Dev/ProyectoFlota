import { httpClient } from "@/api/httpClient";
export const ordenBusquedaService = {
  buscar: (params, options) =>
    httpClient.get("OrdenMantenimiento/buscar", { ...options, params }),
};
