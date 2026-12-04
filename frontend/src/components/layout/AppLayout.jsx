import { useApiQuery } from "@/hooks/useApiQuery";
import { catalogoService } from "@/services/catalogoService";
import { useState } from "react";
import { Menu, X, Wrench } from "lucide-react";
import { NavLink, Outlet, useNavigate, useOutletContext } from "react-router";
import { Button } from "@/components/ui/button";
import { authService } from "@/services/authService";

export default function AppLayout() {
  const { user } = useOutletContext();
  const navigate = useNavigate();
  const configuracion = useApiQuery(
    catalogoService.getConfiguracion,
    "configuracion",
  );
  const [menuAbierto, setMenuAbierto] = useState(false);
  const puedeConsultarCatalogos = [
    "Administrador",
    "Coordinador/Técnico",
  ].includes(user.rol);
  const enlaces = [
    { to: "/", texto: "Inicio", end: true },
    { to: "/activos", texto: "Activos" },
    ...(puedeConsultarCatalogos
      ? [{ to: "/categorias", texto: "Categorías" }]
      : []),
    { to: "/ordenes", texto: "Órdenes" },
    ...(puedeConsultarCatalogos
      ? [
          { to: "/preventivo", texto: "Preventivo" },
          ...(configuracion.data?.signalRInvestigacion
            ? [{ to: "/alertas-stock", texto: "Alertas de stock" }]
            : []),
          { to: "/tecnicos", texto: "Técnicos" },
          { to: "/especialidades", texto: "Especialidades" },
          { to: "/repuestos", texto: "Repuestos" },
          { to: "/proveedores", texto: "Proveedores" },
        ]
      : []),
    ...(user.rol === "Administrador"
      ? [
          { to: "/reportes/dashboard", texto: "Dashboard" },
          { to: "/usuarios", texto: "Usuarios" },
        ]
      : []),
  ];

  function cerrarSesion() {
    authService.logout();
    navigate("/login", { replace: true });
  }
  const salir = (
    <Button
      variant="outline"
      onClick={cerrarSesion}
      className="shrink-0 border-white/35 bg-transparent text-white hover:bg-white/15 hover:text-white"
    >
      Cerrar sesión
    </Button>
  );

  return (
    <div className="min-h-svh bg-background text-foreground">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:rounded-md focus:bg-background focus:p-3 focus:text-foreground"
      >
        Ir al contenido
      </a>
      <header className="border-b border-primary/20 bg-primary text-primary-foreground shadow-sm">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex min-h-20 items-center justify-between gap-3 py-3">
            <span className="flex min-w-0 items-center gap-3 font-semibold">
              <Wrench
                className="hidden size-5 shrink-0 sm:block"
                aria-hidden="true"
              />
              <span className="text-base leading-snug sm:text-lg">
                Mantenimiento de Flota
              </span>
            </span>
            <div className="flex min-w-0 items-center gap-4">
              <div className="text-right text-sm">
                <p className="font-medium">{user.nombreCompleto}</p>
                <p className="text-white/75">{user.rol}</p>
              </div>
              <span className="hidden xl:block">{salir}</span>
            </div>
            <Button
              variant="outline"
              className="shrink-0 gap-2 border-white/35 bg-transparent text-white hover:bg-white/15 hover:text-white xl:hidden"
              aria-expanded={menuAbierto}
              aria-controls="menu-principal"
              onClick={() => setMenuAbierto(!menuAbierto)}
            >
              {menuAbierto ? (
                <X className="size-4" aria-hidden="true" />
              ) : (
                <Menu className="size-4" aria-hidden="true" />
              )}
              {menuAbierto ? "Cerrar menú" : "Menú"}
            </Button>
          </div>
          <div
            id="menu-principal"
            className={`${menuAbierto ? "block" : "hidden"} border-t border-white/15 py-3 xl:block`}
            onKeyDown={(event) => {
              if (event.key === "Escape") setMenuAbierto(false);
            }}
          >
            <nav
              aria-label="Navegación principal"
              className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:flex xl:flex-wrap xl:gap-1"
            >
              {[
                {
                  titulo: "Operación",
                  rutas: [
                    "/",
                    "/activos",
                    "/ordenes",
                    "/preventivo",
                    "/alertas-stock",
                  ],
                },
                {
                  titulo: "Catálogos",
                  rutas: [
                    "/categorias",
                    "/tecnicos",
                    "/especialidades",
                    "/repuestos",
                    "/proveedores",
                  ],
                },
                {
                  titulo: "Administración y reportes",
                  rutas: ["/usuarios", "/reportes/dashboard"],
                },
              ].map((grupo) => {
                const visibles = enlaces.filter((e) =>
                  grupo.rutas.includes(e.to),
                );
                return (
                  visibles.length > 0 && (
                    <div
                      key={grupo.titulo}
                      className="col-span-full space-y-1 border-white/20 xl:border-r xl:pr-3"
                    >
                      <p className="px-3 text-sm font-semibold text-white/70">
                        {grupo.titulo}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {visibles.map(({ to, texto, end }) => (
                          <NavLink
                            key={to}
                            to={to}
                            end={end}
                            onClick={() => setMenuAbierto(false)}
                            className={({ isActive }) =>
                              `flex min-h-11 items-center rounded-md px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-white ${isActive ? "bg-white/20 text-white" : "text-white/85 hover:bg-white/10"}`
                            }
                          >
                            {texto}
                          </NavLink>
                        ))}
                      </div>
                    </div>
                  )
                );
              })}
            </nav>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 xl:hidden">
              <div className="min-w-0 text-sm">
                <p className="wrap-anywhere font-medium">
                  {user.nombreCompleto}
                </p>
                <p className="text-white/75">{user.rol}</p>
              </div>
              {salir}
            </div>
          </div>
        </div>
      </header>
      <main
        id="contenido-principal"
        className="mx-auto w-full min-w-0 max-w-6xl px-4 py-5 sm:px-6 sm:py-6"
      >
        <Outlet context={{ user }} />
      </main>
    </div>
  );
}
