import { activoService } from "@/services/activoService";
import EstadoOrdenBadge from "@/features/ordenes/components/EstadoOrdenBadge";
import { catalogoService } from "@/services/catalogoService";
import { useState } from "react";
import {
  Link,
  useOutletContext,
  useSearchParams,
  useNavigate,
} from "react-router";
import { Button } from "@/components/ui/button";
import OrdenFormDialog from "@/features/ordenes/components/OrdenFormDialog";
import ResultadoConsulta from "@/components/shared/ResultadoConsulta";
import { useApiQuery } from "@/hooks/useApiQuery";
import { ordenBusquedaService } from "@/services/ordenBusquedaService";
import { formatFechaHora } from "@/utils/format";
export default function OrdenesPage() {
  const opciones = useApiQuery(catalogoService.getOrdenes, "opciones-orden");

  const { user } = useOutletContext();
  const [params, setParams] = useSearchParams(
    user.rol === "Coordinador/Técnico" ? { estado: "4" } : {},
  );
  const navigate = useNavigate();
  const [formulario, setFormulario] = useState(false);
  const activos = useApiQuery(activoService.getListado, "activos-filtro");
  const filtros = {
    estado: params.get("estado") || undefined,
    activoId: params.get("activoId") || undefined,
    tipo: params.get("tipo") || undefined,
    prioridad: params.get("prioridad") || undefined,
    pageNumber: Number(params.get("page") || 1),
    pageSize: 10,
  };
  const consulta = useApiQuery(
    (o) => ordenBusquedaService.buscar(filtros, o),
    params.toString(),
  );
  const datos = consulta.data;
  function filtrar(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const p = {};
    for (const [k, v] of f.entries()) if (v) p[k] = v;
    setParams(p);
  }
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap justify-between gap-3">
        <h1 className="text-2xl font-semibold">
          {user.rol === "Solicitante/Consulta"
            ? "Mis solicitudes"
            : "Órdenes de mantenimiento"}
        </h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={consulta.reload}>
            Actualizar
          </Button>
          {["Administrador", "Solicitante/Consulta"].includes(user.rol) && (
            <Button onClick={() => setFormulario(true)}>Nueva solicitud</Button>
          )}
        </div>
      </div>
      <form
        className="grid gap-3 rounded-lg border bg-card p-4 sm:grid-cols-2 lg:grid-cols-5"
        onSubmit={filtrar}
        key={params.toString()}
      >
        <div>
          <label htmlFor="filtro-estado">Estado</label>
          <select
            key={opciones.data?.estados?.length ?? 0}
            id="filtro-estado"
            name="estado"
            defaultValue={params.get("estado") || ""}
            className="h-10 w-full rounded border bg-background px-2"
          >
            <option value="">Todos</option>
            {(opciones.data?.estados ?? []).map((n, id) => (
              <option key={id} value={id}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filtro-activo">Activo</label>
          <select
            key={activos.data?.length ?? 0}
            id="filtro-activo"
            name="activoId"
            defaultValue={params.get("activoId") || ""}
            className="h-10 w-full rounded border bg-background px-2"
          >
            <option value="">Todos los activos</option>
            {(activos.data ?? []).map((a) => (
              <option key={a.id} value={a.id}>
                {a.codigo} — {a.nombre}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filtro-tipo">Tipo</label>
          <select
            key={opciones.data?.tipos?.length ?? 0}
            id="filtro-tipo"
            name="tipo"
            defaultValue={params.get("tipo") || ""}
            className="h-10 w-full rounded border bg-background px-2"
          >
            <option value="">Todos</option>
            {(opciones.data?.tipos ?? []).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filtro-prioridad">Prioridad</label>
          <select
            key={opciones.data?.prioridades?.length ?? 0}
            id="filtro-prioridad"
            name="prioridad"
            defaultValue={params.get("prioridad") || ""}
            className="h-10 w-full rounded border bg-background px-2"
          >
            <option value="">Todas</option>
            {(opciones.data?.prioridades ?? []).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </div>
        <Button className="self-end" disabled={consulta.loading}>
          Buscar
        </Button>
      </form>
      <ResultadoConsulta consulta={consulta}>
        {datos &&
          (datos.data.length === 0 ? (
            <p>No hay órdenes que coincidan con los filtros.</p>
          ) : (
            <div className="overflow-x-auto rounded border bg-card">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    <th className="p-3">Código</th>
                    <th>Activo</th>
                    <th>Tipo</th>
                    <th>Prioridad</th>
                    <th>Estado</th>
                    <th>Días en estado</th>
                    <th>Solicitud</th>
                  </tr>
                </thead>
                <tbody>
                  {datos.data.map((o) => (
                    <tr key={o.id} className="border-t">
                      <td className="p-3">
                        <Link className="underline" to={`/ordenes/${o.id}`}>
                          {o.codigo}
                        </Link>
                      </td>
                      <td>{o.activoCodigo}</td>
                      <td>{o.tipoMantenimiento}</td>
                      <td>{o.prioridad}</td>
                      <td>
                        <EstadoOrdenBadge estado={o.estadoActual} />
                      </td>
                      <td>{o.diasEnEstadoActual}</td>
                      <td>{formatFechaHora(o.fechaSolicitud)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        {datos && (
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              disabled={datos.pageNumber <= 1}
              onClick={() =>
                setParams({
                  ...Object.fromEntries(params),
                  page: String(datos.pageNumber - 1),
                })
              }
            >
              Anterior
            </Button>
            <span>
              Página {datos.pageNumber} de {Math.max(1, datos.totalPages)} ·{" "}
              {datos.totalRecords} órdenes
            </span>
            <Button
              variant="outline"
              disabled={datos.pageNumber >= datos.totalPages}
              onClick={() =>
                setParams({
                  ...Object.fromEntries(params),
                  page: String(datos.pageNumber + 1),
                })
              }
            >
              Siguiente
            </Button>
          </div>
        )}
      </ResultadoConsulta>
      {formulario && (
        <OrdenFormDialog
          onClose={() => setFormulario(false)}
          onSaved={(o) => {
            setFormulario(false);
            if (o?.id) navigate(`/ordenes/${o.id}`);
            else consulta.reload();
          }}
        />
      )}
    </section>
  );
}
