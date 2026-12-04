import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatFechaHora } from "@/utils/format";

export default function HistorialEstados({
  items,
  estados,
  sinPaginacion = false,
}) {
  const [page, setPage] = useState(1);
  const total = Math.max(1, Math.ceil(items.length / 10));
  const actual = Math.min(page, total);
  if (items.length === 0)
    return (
      <p className="text-sm text-muted-foreground">
        No hay cambios registrados disponibles.
      </p>
    );
  return (
    <div className="overflow-x-auto rounded-md border">
      {!sinPaginacion && (
        <div className="flex items-center gap-3 p-3">
          <Button
            variant="outline"
            disabled={actual <= 1}
            onClick={() => setPage(actual - 1)}
          >
            Anterior
          </Button>
          <span>
            Página {actual} de {total}
          </span>
          <Button
            variant="outline"
            disabled={actual >= total}
            onClick={() => setPage(actual + 1)}
          >
            Siguiente
          </Button>
        </div>
      )}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Fecha y hora</TableHead>
            <TableHead>Anterior</TableHead>
            <TableHead>Nuevo estado</TableHead>
            <TableHead>Responsable</TableHead>
            <TableHead>Observación</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.slice((actual - 1) * 10, actual * 10).map((item) => (
            <TableRow key={item.id}>
              <TableCell>{formatFechaHora(item.fechaUtc)}</TableCell>
              <TableCell>
                {item.estadoAnterior == null
                  ? "Registro inicial"
                  : (estados[item.estadoAnterior] ?? "Desconocido")}
              </TableCell>
              <TableCell>
                {estados[item.estadoNuevo] ?? "Desconocido"}
              </TableCell>
              <TableCell>
                {item.usuarioNombre || `Usuario #${item.usuarioId}`}{" "}
              </TableCell>
              <TableCell className="max-w-xs whitespace-pre-wrap">
                {item.ordenCodigo ? `${item.ordenCodigo}: ` : ""}
                {item.observacion || "—"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
