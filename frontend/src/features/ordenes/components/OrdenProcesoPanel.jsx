import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import HistorialPaginado from "@/components/shared/HistorialPaginado";
import OrdenOperacionDialog from "@/features/ordenes/components/OrdenOperacionDialog";
import { useApiQuery } from "@/hooks/useApiQuery";
import { ordenProcesoService } from "@/services/ordenProcesoService";
import { estadosOrden } from "@/utils/ordenes";
import { formatDecimal, formatFechaHora } from "@/utils/format";
import { getErrorMessage } from "@/utils/apiError";

export default function OrdenProcesoPanel({ orden, user, onUpdated }) {
  const [operacion, setOperacion] = useState(null);
  const consulta = useApiQuery(
    (options) => ordenProcesoService.getDetalle(orden.id, options),
    String(orden.id),
  );
  const puedeOperar = ["Administrador", "Coordinador/Técnico"].includes(
    user.rol,
  );
  const acciones = orden.accionesDisponibles ?? [];
  const data = consulta.data;
  function guardado() {
    setOperacion(null);
    onUpdated();
  }
  return (
    <div className="space-y-6">
      {puedeOperar && (
        <Card>
          <CardHeader>
            <CardTitle>Gestionar orden</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {acciones.map((accion) => (
                <Button
                  key={accion.estado}
                  variant={accion.estado === 7 ? "outline" : "default"}
                  onClick={() => setOperacion({ ...accion, tipo: "estado" })}
                >
                  {accion.titulo}
                </Button>
              ))}
              {orden.puedeRegistrarTecnicos && (
                <>
                  <Button
                    variant="outline"
                    onClick={() =>
                      setOperacion({
                        tipo: "tecnico",
                        titulo: "Registrar técnico y horas",
                      })
                    }
                  >
                    Registrar técnico y horas
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() =>
                      setOperacion({
                        tipo: "repuesto",
                        titulo: "Registrar consumo de repuesto",
                      })
                    }
                  >
                    Registrar repuesto
                  </Button>
                </>
              )}
            </div>
            {[3, 6, 7].includes(orden.estadoActual) && (
              <p>La orden está finalizada y no admite modificaciones.</p>
            )}
            {orden.estadoActual === 1 && user.rol !== "Administrador" && (
              <p className="text-sm text-muted-foreground">
                La aprobación o el rechazo corresponde al administrador.
              </p>
            )}
            {orden.estadoActual === 5 && (
              <p className="text-sm">
                Hay consumos pendientes. Un administrador debe reponer el stock
                antes de reanudar.
              </p>
            )}
          </CardContent>
        </Card>
      )}
      {consulta.loading ? (
        <p role="status">Cargando participaciones e historial...</p>
      ) : consulta.error ? (
        <div role="alert" className="space-y-2">
          <p>{getErrorMessage(consulta.error)}</p>
          <Button variant="outline" onClick={consulta.reload}>
            Reintentar proceso
          </Button>
        </div>
      ) : (
        data && (
          <>
            <p className="rounded-md border bg-card p-4">
              Horas: {formatDecimal(orden.totales.horas)} · Mano de obra: ₡
              {formatDecimal(orden.totales.manoObra)} · Repuestos: ₡
              {formatDecimal(orden.totales.repuestos)} · Total: ₡
              {formatDecimal(orden.totales.total)}
            </p>
            <Card>
              <CardHeader>
                <CardTitle>Técnicos y mano de obra</CardTitle>
              </CardHeader>
              <CardContent>
                {data.tecnicos.length === 0 ? (
                  <p>No hay técnicos registrados.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Técnico</TableHead>
                          <TableHead>Especialidad</TableHead>
                          <TableHead>Horas</TableHead>
                          <TableHead>Tarifa por hora</TableHead>
                          <TableHead>Subtotal</TableHead>
                          <TableHead>Fecha</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.tecnicos.map((t) => (
                          <TableRow key={t.tecnicoId}>
                            <TableCell>{t.nombreCompleto}</TableCell>
                            <TableCell>{t.especialidadNombre}</TableCell>
                            <TableCell>
                              {formatDecimal(t.horasTrabajadas)}
                            </TableCell>
                            <TableCell>
                              ₡{formatDecimal(t.tarifaPorHora)}
                            </TableCell>
                            <TableCell>₡{formatDecimal(t.subtotal)}</TableCell>
                            <TableCell>
                              {formatFechaHora(t.fechaAsignacionUtc)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Consumo de repuestos</CardTitle>
              </CardHeader>
              <CardContent>
                {data.repuestos.length === 0 ? (
                  <p>No hay repuestos registrados.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Repuesto</TableHead>
                          <TableHead>Cantidad</TableHead>
                          <TableHead>Costo unitario</TableHead>
                          <TableHead>Subtotal</TableHead>
                          <TableHead>Stock disponible</TableHead>
                          <TableHead>Faltante</TableHead>
                          <TableHead>Estado del consumo</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.repuestos.map((r) => (
                          <TableRow key={r.id}>
                            <TableCell>{r.nombre}</TableCell>
                            <TableCell>{formatDecimal(r.cantidad)}</TableCell>
                            <TableCell>
                              ₡{formatDecimal(r.costoUnitario)}
                            </TableCell>
                            <TableCell>₡{formatDecimal(r.subtotal)}</TableCell>
                            <TableCell>
                              {r.pendiente
                                ? formatDecimal(r.stockDisponible)
                                : "—"}
                            </TableCell>
                            <TableCell
                              className={
                                r.faltante > 0
                                  ? "font-semibold text-destructive"
                                  : ""
                              }
                            >
                              {formatDecimal(r.faltante)}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {r.pendiente
                                  ? orden.estadoActual === 7
                                    ? "No consumido (orden cancelada)"
                                    : "Pendiente de stock"
                                  : "Consumido"}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Historial de la orden</CardTitle>
              </CardHeader>
              <CardContent>
                <HistorialPaginado id={orden.id} estados={estadosOrden} />
              </CardContent>
            </Card>
          </>
        )
      )}
      {operacion && (
        <OrdenOperacionDialog
          orden={orden}
          operacion={operacion}
          onClose={() => setOperacion(null)}
          onSaved={guardado}
        />
      )}
    </div>
  );
}
