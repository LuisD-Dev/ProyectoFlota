import { createBrowserRouter } from 'react-router'

import AppLayout from '@/components/layout/AppLayout'
import NotFound from '@/components/shared/NotFound'

import HomePage from '@/features/home/pages/HomePage'
import LoginPage from '@/features/auth/pages/LoginPage'

import ActivosPage from '@/features/activos/pages/ActivosPage'
import ActivoDetallePage from '@/features/activos/pages/ActivoDetallePage'

import CategoriasPage from '@/features/categorias/pages/CategoriasPage'

import OrdenesPage from '@/features/ordenes/pages/OrdenesPage'
import OrdenDetallePage from '@/features/ordenes/pages/OrdenDetallePage'

import StockAlertsPage from '@/features/stock/pages/StockAlertsPage'

import TecnicosPage from '@/features/tecnicos/pages/TecnicosPage'
import TecnicoDetallePage from '@/features/tecnicos/pages/TecnicoDetallePage'
import EspecialidadesPage from '@/features/especialidades/pages/EspecialidadesPage'
import RepuestosPage from '@/features/repuestos/pages/RepuestosPage'
import RepuestoDetallePage from '@/features/repuestos/pages/RepuestoDetallePage'
import ProveedoresPage from '@/features/proveedores/pages/ProveedoresPage'
import UsuariosPage from '@/features/usuarios/pages/UsuariosPage'

import ProtectedRoute from '@/routes/ProtectedRoute'

export const router = createBrowserRouter([
    {
        path: '/login',
        element: <LoginPage />,
    },
    {
        element: <ProtectedRoute />,
        children: [
            {
                path: '/',
                element: <AppLayout />,
                children: [
                    {
                        index: true,
                        element: <HomePage />,
                    },
                    {
                        path: 'activos',
                        element: <ActivosPage />,
                    },
                    {
                        path: 'activos/:id',
                        element: <ActivoDetallePage />,
                    },
                    {
                        path: 'categorias',
                        element: <CategoriasPage />,
                    },
                    {
                        path: 'alertas-stock',
                        element: <StockAlertsPage />,
                    },
                    {
                        path: 'tecnicos',
                        element: <TecnicosPage />,
                    },
                    {
                        path: 'tecnicos/:id',
                        element: <TecnicoDetallePage />,
                    },
                    {
                        path: 'especialidades',
                        element: <EspecialidadesPage />,
                    },
                    {
                        path: 'repuestos',
                        element: <RepuestosPage />,
                    },
                    {
                        path: 'repuestos/:id',
                        element: <RepuestoDetallePage />,
                    },
                    {
                        path: 'proveedores',
                        element: <ProveedoresPage />,
                    },
                    {
                        path: 'usuarios',
                        element: <UsuariosPage />,
                    },
                    {
                        path: 'ordenes',
                        element: <OrdenesPage />,
                    },
                    {
                        path: 'ordenes/:id',
                        element: <OrdenDetallePage />,
                    },
                ],
            },
        ],
    },
    {
        path: '*',
        element: <NotFound />,
    },
])