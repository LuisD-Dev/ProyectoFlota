import { useState } from "react";
import { Link, useOutletContext } from "react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import ResultadoConsulta from "@/components/shared/ResultadoConsulta";
import PreventivoBadge from "@/features/preventivo/components/PreventivoBadge";
import { useApiQuery } from "@/hooks/useApiQuery";
import { avanceService } from "@/services/avanceService";
import { estadosOrden } from "@/utils/ordenes";
import { formatDecimal } from "@/utils/format";
export default function DashboardPage() {
  const { user } = useOutletContext();
  const [filtros, setFiltros] = useState({});
  const consulta = useApiQuery(
    (o) => avanceService.dashboard(filtros, o),
    JSON.stringify(filtros),
    user.rol === "Administrador",
  );
  if (user.rol !== "Administrador")
    return (
      <p role="alert">Este reporte está disponible para el administrador.</p>
    );
  const d = consulta.data;
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard general</h1>
        <p className="text-muted-foreground">
          Órdenes por fecha de solicitud; inventario y preventivos al momento de
          consultar.
        </p>
      </div>
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          setFiltros({
            desde: f.get("desde") || undefined,
            hasta: f.get("hasta") || undefined,
          });
        }}
      >
        <div>
          <label htmlFor="reporte-desde">Desde</label>
          <Input id="reporte-desde" name="desde" type="date" />
        </div>
        <div>
          <label htmlFor="reporte-hasta">Hasta</label>
          <Input id="reporte-hasta" name="hasta" type="date" />
        </div>
        <Button disabled={consulta.loading}>Consultar</Button>
        <Button
          type="button"
          variant="outline"
          onClick={consulta.reload}
          disabled={consulta.loading}
        >
          Actualizar
        </Button>
      </form>
      <ResultadoConsulta consulta={consulta}>
        {d && (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {d.ordenesPorEstado.map((e) => (
                <Link
                  key={e.estado}
                  to={`/ordenes?estado=${e.estado}`}
                  className="rounded-xl border bg-card p-4 hover:border-primary"
                >
                  <p className="text-sm">{estadosOrden[e.estado]}</p>
                  <p className="text-3xl font-semibold">{e.cantidad}</p>
                </Link>
              ))}
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Hasta diez alertas preventivas</CardTitle>
              </CardHeader>
              <CardContent>
                {d.preventivos.length === 0 ? (
                  <p>No hay activos próximos o vencidos.</p>
                ) : (
                  <ul className="space-y-3">
                    {d.preventivos.map((a) => (
                      <li
                        key={a.activoId}
                        className="flex flex-wrap items-center gap-3"
                      >
                        <Link
                          className="underline"
                          to={`/activos/${a.activoId}`}
                        >
                          {a.codigo} — {a.nombre}
                        </Link>
                        <PreventivoBadge estado={a.estadoPreventivo} />
                        <span>{a.porcentajeUso}%</span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Stock bajo y proveedor recomendado</CardTitle>
              </CardHeader>
              <CardContent>
                {d.stockBajo.length === 0 ? (
                  <p>No hay repuestos bajo mínimo.</p>
                ) : (
                  <ul className="space-y-3">
                    {d.stockBajo.map((r) => (
                      <li key={r.id} className="rounded border p-3">
                        <Link
                          className="font-medium underline"
                          to={`/repuestos/${r.id}`}
                        >
                          {r.codigo} — {r.nombre}
                        </Link>
                        <p>
                          Stock {formatDecimal(r.stockActual)} · Mínimo{" "}
                          {formatDecimal(r.stockMinimo)} · Faltan{" "}
                          {formatDecimal(r.faltante)}
                        </p>
                        <p>
                          Recomendado:{" "}
                          {d.proveedoresRecomendados[r.id]?.nombre ??
                            "Sin ofertas"}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </ResultadoConsulta>
    </section>
  );
}
