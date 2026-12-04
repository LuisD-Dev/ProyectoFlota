import { useState } from "react";
import { useOutletContext } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import ResultadoConsulta from "@/components/shared/ResultadoConsulta";
import PreventivoBadge from "@/features/preventivo/components/PreventivoBadge";
import { useApiQuery } from "@/hooks/useApiQuery";
import { avanceService } from "@/services/avanceService";
import { getErrorMessage } from "@/utils/apiError";
import { formatFechaHora } from "@/utils/format";
export default function ActivoPreventivo({ id, onUpdated }) {
  const { user } = useOutletContext();
  const puede = ["Administrador", "Coordinador/Técnico"].includes(user.rol);
  const consulta = useApiQuery(
    (o) => avanceService.preventivo(id, o),
    `preventivo-${id}`,
  );
  const lecturas = useApiQuery(
    (o) => avanceService.lecturas(id, o),
    `lecturas-${id}`,
    puede,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  async function guardar(event, tipo) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const datos = new FormData(event.currentTarget);
    try {
      if (tipo === "lectura")
        await avanceService.lectura(id, Number(datos.get("kilometraje")));
      else
        await avanceService.regla(id, {
          intervaloKm: datos.get("intervalo")
            ? Number(datos.get("intervalo"))
            : null,
          umbralAviso: datos.get("umbral") ? Number(datos.get("umbral")) : null,
        });
      toast.success(
        tipo === "lectura" ? "Lectura registrada." : "Regla actualizada.",
      );
      consulta.reload();
      lecturas.reload();
      onUpdated?.();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }
  const a = consulta.data;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Preventivo y lecturas</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <ResultadoConsulta consulta={consulta}>
          {a && (
            <div className="space-y-2">
              <PreventivoBadge estado={a.estadoPreventivo} />
              <p>
                Uso: {a.porcentajeUso}% · Base: {a.baseKm} km · Intervalo:{" "}
                {a.intervaloKm} km · Restantes: {a.kmRestantes} km
              </p>
              <progress
                max="100"
                value={a.porcentajeUso}
                className="w-full accent-primary"
                aria-label="Uso del intervalo preventivo"
              />
            </div>
          )}
        </ResultadoConsulta>
        {user.rol === "Administrador" && (
          <>
            <form onSubmit={(e) => guardar(e, "lectura")} className="space-y-2">
              <label htmlFor="nueva-lectura">Nuevo kilometraje *</label>
              <Input
                id="nueva-lectura"
                name="kilometraje"
                type="number"
                min={a?.kilometraje ?? 0}
                max="2147483647"
                step="1"
                required
              />
              <Button disabled={saving}>Registrar lectura</Button>
            </form>
            <form onSubmit={(e) => guardar(e, "regla")} className="space-y-2">
              <p className="font-medium">
                Excepción por activo (vacío hereda categoría)
              </p>
              <label htmlFor="intervalo-activo">Intervalo en km</label>
              <Input
                id="intervalo-activo"
                name="intervalo"
                type="number"
                min="1"
                max="2147483647"
                step="1"
              />
              <label htmlFor="umbral-activo">Aviso desde (%)</label>
              <Input
                id="umbral-activo"
                name="umbral"
                type="number"
                min="1"
                max="99"
                step="0.01"
              />
              <Button variant="outline" disabled={saving}>
                Guardar regla del activo
              </Button>
            </form>
          </>
        )}
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
        {puede && (
          <ResultadoConsulta consulta={lecturas}>
            <h3 className="font-medium">Lecturas registradas</h3>
            {lecturas.data?.length === 0 ? (
              <p>Sin lecturas registradas.</p>
            ) : (
              <ul className="space-y-2">
                {(lecturas.data ?? []).slice(0, 20).map((l) => (
                  <li key={l.id} className="rounded border p-2">
                    {l.kilometraje.toLocaleString("es-CR")} km ·{" "}
                    {formatFechaHora(l.fechaUtc)} · {l.usuario}
                  </li>
                ))}
              </ul>
            )}
          </ResultadoConsulta>
        )}
      </CardContent>
    </Card>
  );
}
