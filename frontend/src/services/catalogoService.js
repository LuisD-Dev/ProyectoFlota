import { httpClient } from "@/api/httpClient";

export const catalogoService = {
  async getConfiguracion(options) {
    return (await httpClient.get("Catalogos/configuracion", options)).data;
  },
  async getOrdenes(options) {
    return (await httpClient.get("Catalogos/ordenes", options)).data;
  },
  async getCategorias(options) {
    const result = await httpClient.get("CategoriaActivo", options);
    return result.data ?? [];
  },
};
