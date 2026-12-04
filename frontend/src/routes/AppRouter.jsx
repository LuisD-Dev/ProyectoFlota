import ErrorPage from "@/components/shared/ErrorPage";
import { createBrowserRouter } from "react-router";

import AppLayout from "@/components/layout/AppLayout";
import NotFound from "@/components/shared/NotFound";

import ProtectedRoute from "@/routes/ProtectedRoute";
import RoleRoute, { ROL_ADMIN, ROL_COORDINADOR } from "@/routes/RoleRoute";

export const router = createBrowserRouter([
  {
    path: "/login",
    errorElement: <ErrorPage />,
    lazy: async () => ({
      Component: (await import("@/features/auth/pages/LoginPage")).default,
    }),
  },
  {
    element: <ProtectedRoute />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: "/",
        element: <AppLayout />,
        children: [
          {
            index: true,
            lazy: async () => ({
              Component: (await import("@/features/home/pages/HomePage"))
                .default,
            }),
          },
          {
            path: "activos",
            lazy: async () => ({
              Component: (await import("@/features/activos/pages/ActivosPage"))
                .default,
            }),
          },
          {
            path: "activos/:id",
            lazy: async () => ({
              Component: (
                await import("@/features/activos/pages/ActivoDetallePage")
              ).default,
            }),
          },
          {
            path: "ordenes",
            lazy: async () => ({
              Component: (await import("@/features/ordenes/pages/OrdenesPage"))
                .default,
            }),
          },
          {
            path: "ordenes/:id",
            lazy: async () => ({
              Component: (
                await import("@/features/ordenes/pages/OrdenDetallePage")
              ).default,
            }),
          },
          {
            element: <RoleRoute roles={[ROL_ADMIN]} />,
            children: [
            {
              path: "reportes/dashboard",
              lazy: async () => ({
                Component: (
                  await import("@/features/reportes/pages/DashboardPage")
                ).default,
              }),
            },
            {
              path: "usuarios",
              lazy: async () => ({
                Component: (
                  await import("@/features/usuarios/pages/UsuariosPage")
                ).default,
              }),
            },
            ],
          },
          {
            element: <RoleRoute roles={[ROL_ADMIN, ROL_COORDINADOR]} />,
            children: [
            {
              path: "preventivo",
              lazy: async () => ({
                Component: (
                  await import("@/features/preventivo/pages/PreventivoPage")
                ).default,
              }),
            },
            {
              path: "ordenes/:id/costos",
              lazy: async () => ({
                Component: (await import("@/features/reportes/pages/CostosPage"))
                  .default,
              }),
            },
            {
              path: "categorias",
              lazy: async () => ({
                Component: (
                  await import("@/features/categorias/pages/CategoriasPage")
                ).default,
              }),
            },
            {
              path: "alertas-stock",
              lazy: async () => ({
                Component: (
                  await import("@/features/stock/pages/StockAlertsPage")
                ).default,
              }),
            },
            {
              path: "tecnicos",
              lazy: async () => ({
                Component: (
                  await import("@/features/tecnicos/pages/TecnicosPage")
                ).default,
              }),
            },
            {
              path: "tecnicos/:id",
              lazy: async () => ({
                Component: (
                  await import("@/features/tecnicos/pages/TecnicoDetallePage")
                ).default,
              }),
            },
            {
              path: "especialidades",
              lazy: async () => ({
                Component: (
                  await import("@/features/especialidades/pages/EspecialidadesPage")
                ).default,
              }),
            },
            {
              path: "repuestos",
              lazy: async () => ({
                Component: (
                  await import("@/features/repuestos/pages/RepuestosPage")
                ).default,
              }),
            },
            {
              path: "repuestos/:id",
              lazy: async () => ({
                Component: (
                  await import("@/features/repuestos/pages/RepuestoDetallePage")
                ).default,
              }),
            },
            {
              path: "proveedores",
              lazy: async () => ({
                Component: (
                  await import("@/features/proveedores/pages/ProveedoresPage")
                ).default,
              }),
            },
            ],
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);
