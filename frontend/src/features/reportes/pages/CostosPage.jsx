import { Link, useOutletContext, useParams } from "react-router";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import ResultadoConsulta from "@/components/shared/ResultadoConsulta";
import { useApiQuery } from "@/hooks/useApiQuery";
import { avanceService } from "@/services/avanceService";
import { formatDecimal, formatFechaHora } from "@/utils/format";
export default function CostosPage() {
  const { id } = useParams();
  const { user } = useOutletContext();
  const permitido = ["Administrador", "Coordinador/Técnico"].includes(user.rol);
  const consulta = useApiQuery(
    (o) => avanceService.costos(id, o),
    `costos-${id}`,
    permitido,
  );
  if (!permitido)
    return (
      <p role="alert">No tiene permiso para consultar el reporte de costos.</p>
    );
  const d = consulta.data;
  return (
    <section className="space-y-5">
      <Link className="underline" to={`/ordenes/${id}`}>
        ← Volver a la orden
      </Link>
      <h1 className="text-2xl font-semibold">Costos de la orden</h1>
      <ResultadoConsulta consulta={consulta}>
        {d && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>{d.codigo}</CardTitle>
              </CardHeader>
              <CardContent>
                <p>
                  {d.activo} · {d.tipo} · Prioridad {d.prioridad}
                </p>
                <p>
                  Solicitud: {formatFechaHora(d.fechaSolicitud)} · Cierre:{" "}
                  {d.fechaCierre
                    ? formatFechaHora(d.fechaCierre)
                    : "Sin cerrar"}
                </p>
                <p className="mt-3 font-semibold">
                  {d.definitivo
                    ? "Costo definitivo al cierre"
                    : "Costo parcial actualizado"}
                  : ₡{formatDecimal(d.totales.total)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Desglose de costos</CardTitle>
              </CardHeader>
              <CardContent>
                {d.lineas.length === 0 ? (
                  <p>No hay participaciones ni consumos registrados.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr>
                          <th>Tipo</th>
                          <th>Recurso</th>
                          <th>Cantidad / horas</th>
                          <th>Precio / tarifa fijada</th>
                          <th>Subtotal</th>
                          <th>Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {d.lineas.map((l, i) => (
                          <tr key={i} className="border-t">
                            <td className="py-3">{l.tipo}</td>
                            <td>{l.nombre}</td>
                            <td>{formatDecimal(l.cantidad)}</td>
                            <td>₡{formatDecimal(l.unitario)}</td>
                            <td>₡{formatDecimal(l.subtotal)}</td>
                            <td>
                              {l.pendiente ? "Pendiente: excluido" : "Aplicado"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div>
                    <dt>Mano de obra ({d.totales.horas} horas)</dt>
                    <dd>
                      ₡{formatDecimal(d.totales.manoObra)} ·{" "}
                      {d.porcentajeManoObra}%
                    </dd>
                  </div>
                  <div>
                    <dt>Repuestos consumidos</dt>
                    <dd>
                      ₡{formatDecimal(d.totales.repuestos)} ·{" "}
                      {d.porcentajeRepuestos}%
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Comparación con órdenes completadas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p>
                  Mismo tipo y prioridad, excluyendo esta orden. Muestra:{" "}
                  {d.muestraComparacion} órdenes.
                </p>
                {d.promedioComparable == null ? (
                  <p>No hay órdenes comparables; no se calcula una banda.</p>
                ) : (
                  <>
                    <p>
                      Promedio: ₡{formatDecimal(d.promedioComparable)} ·
                      Diferencia: ₡{formatDecimal(d.diferencia)}
                    </p>
                    <p>
                      Banda esperada ±20%: ₡{formatDecimal(d.limiteInferior)} a
                      ₡{formatDecimal(d.limiteSuperior)}
                    </p>
                    <p className="font-semibold">{d.banda}</p>
                  </>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </ResultadoConsulta>
    </section>
  );
}
