import { Link, useRouteError } from "react-router";
import { Button } from "@/components/ui/button";
export default function ErrorPage() {
  const error = useRouteError();
  const mensaje =
    error?.status === 404
      ? "La página solicitada no existe."
      : error?.status === 403
        ? "No tiene permiso para acceder a esta página."
        : "No se pudo cargar la página. Compruebe la conexión y vuelva a intentar.";
  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-semibold">
        No se pudo completar la consulta
      </h1>
      <p role="alert">{mensaje}</p>
      <div className="flex gap-3">
        <Button onClick={() => window.location.reload()}>Reintentar</Button>
        <Link className="underline" to="/">
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
