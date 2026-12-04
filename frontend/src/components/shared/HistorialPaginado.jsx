import { useState } from "react";
import { Button } from "@/components/ui/button";
import HistorialEstados from "@/components/shared/HistorialEstados";
import ResultadoConsulta from "@/components/shared/ResultadoConsulta";
import { useApiQuery } from "@/hooks/useApiQuery";
import { ordenProcesoService } from "@/services/ordenProcesoService";
export default function HistorialPaginado({ id, activo = false, estados }) {
  const [page, setPage] = useState(1);
  const consulta = useApiQuery(
    (o) => ordenProcesoService.historialPagina(id, activo, page, o),
    `historial-${id}-${activo}-${page}`,
  );
  const d = consulta.data;
  return (
    <ResultadoConsulta consulta={consulta}>
      {d && (
        <>
          <HistorialEstados items={d.data} estados={estados} sinPaginacion />
          <div className="mt-3 flex items-center gap-3">
            <Button
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Anterior
            </Button>
            <span>
              Página {page} de {Math.max(1, d.totalPages)} · {d.totalRecords}{" "}
              cambios
            </span>
            <Button
              variant="outline"
              disabled={page >= d.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Siguiente
            </Button>
          </div>
        </>
      )}
    </ResultadoConsulta>
  );
}
