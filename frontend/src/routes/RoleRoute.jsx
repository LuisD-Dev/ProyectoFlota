import { Outlet, useOutletContext } from "react-router";

import AccesoNoAutorizado from "@/components/shared/AccesoNoAutorizado";

export const ROL_ADMIN = "Administrador";
export const ROL_COORDINADOR = "Coordinador/Técnico";

/**
 * Guarda de ruta por rol: si el rol del usuario autenticado no está permitido,
 * muestra la pantalla "Acceso no autorizado" en lugar de la página.
 * La API sigue siendo la que decide (403); esto evita pantallas vacías o inútiles.
 */
export default function RoleRoute({ roles }) {
  const context = useOutletContext();

  if (!roles.includes(context?.user?.rol)) {
    return <AccesoNoAutorizado />;
  }

  return <Outlet context={context} />;
}
