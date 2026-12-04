import { Link, useOutletContext } from "react-router";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import DashboardPage from "@/features/reportes/pages/DashboardPage";
export default function HomePage() {
  const { user } = useOutletContext();
  if (user.rol === "Administrador") return <DashboardPage />;
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">
          Bienvenido, {user.nombreCompleto}
        </h1>
        <p className="text-muted-foreground">
          {user.rol} · Mantenimiento de Flota
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>
              {user.rol === "Solicitante/Consulta"
                ? "Mis solicitudes"
                : "Gestión de mantenimiento"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p>Consulte las órdenes disponibles para su rol y su historial.</p>
            <Link className="mt-4 inline-block underline" to="/ordenes">
              Abrir órdenes
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Activos</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Consulte los recursos y su estado actual.</p>
            <Link className="mt-4 inline-block underline" to="/activos">
              Consultar activos
            </Link>
          </CardContent>
        </Card>
        {user.rol === "Coordinador/Técnico" && (
          <Card>
            <CardHeader>
              <CardTitle>Evaluación preventiva</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Revise kilometraje, alertas y mantenimiento próximo.</p>
              <Link className="mt-4 inline-block underline" to="/preventivo">
                Evaluar preventivos
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </section>
  );
}
