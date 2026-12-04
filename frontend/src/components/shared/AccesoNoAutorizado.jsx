import { Link } from "react-router";
import { ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function AccesoNoAutorizado() {
  return (
    <main className="mx-auto max-w-xl space-y-4 p-6" role="alert">
      <ShieldAlert aria-hidden="true" className="size-10 text-destructive" />
      <h1 className="text-2xl font-semibold">Acceso no autorizado</h1>
      <p>Tu rol no tiene permiso para ver esta pantalla.</p>
      <Button asChild>
        <Link to="/">Volver al inicio</Link>
      </Button>
    </main>
  );
}
