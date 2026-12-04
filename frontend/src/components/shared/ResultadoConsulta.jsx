import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/utils/apiError";
export default function ResultadoConsulta({ consulta, children }) {
  if (consulta.loading) return <p role="status">Cargando información...</p>;
  if (consulta.error)
    return (
      <div role="alert" className="space-y-3">
        <p className="text-destructive">{getErrorMessage(consulta.error)}</p>
        <Button variant="outline" onClick={consulta.reload}>
          Reintentar
        </Button>
      </div>
    );
  return children;
}
