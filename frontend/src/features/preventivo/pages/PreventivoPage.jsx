import { useState } from "react";
import { Link, useOutletContext } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import ResultadoConsulta from "@/components/shared/ResultadoConsulta";
import PreventivoBadge from "@/features/preventivo/components/PreventivoBadge";
import { useApiQuery } from "@/hooks/useApiQuery";
import { avanceService } from "@/services/avanceService";
import { getErrorMessage } from "@/utils/apiError";
export default function PreventivoPage() {
  const { user } = useOutletContext();
  const permitido = ["Administrador", "Coordinador/Técnico"].includes(user.rol);
  const consulta = useApiQuery(avanceService.evaluar, "preventivo", permitido);
  const [seleccion, setSeleccion] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  async function generar() {
    setSaving(true);
    setError(null);
    try {
      await avanceService.generar(seleccion.activoId);
      toast.success("Solicitud preventiva creada.");
      setSeleccion(null);
      consulta.reload();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }
  if (!permitido)
    return <p role="alert">No tiene permiso para evaluar preventivos.</p>;
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Mantenimiento preventivo</h1>
          <p className="text-muted-foreground">
            Evaluación por kilómetros desde el último preventivo completado.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={consulta.reload}
          disabled={consulta.loading}
        >
          Evaluar
        </Button>
      </div>
      <ResultadoConsulta consulta={consulta}>
        <div className="grid gap-4 md:grid-cols-2">
          {(consulta.data ?? []).map((a) => (
            <Card key={a.activoId}>
              <CardHeader>
                <CardTitle>
                  <Link className="underline" to={`/activos/${a.activoId}`}>
                    {a.codigo} — {a.nombre}
                  </Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <PreventivoBadge estado={a.estadoPreventivo} />
                <p>
                  {a.kilometraje.toLocaleString("es-CR")} km · Base:{" "}
                  {a.baseKm.toLocaleString("es-CR")} km · Intervalo:{" "}
                  {a.intervaloKm.toLocaleString("es-CR")} km
                </p>
                <p>
                  Uso del intervalo: {a.porcentajeUso}% · Aviso desde{" "}
                  {a.umbralAviso}% · Restantes: {a.kmRestantes} km
                </p>
                <progress
                  className="h-3 w-full accent-primary"
                  aria-label={`Uso preventivo de ${a.codigo}`}
                  max="100"
                  value={a.porcentajeUso}
                />
                {user.rol === "Administrador" && (
                  <Button
                    disabled={!a.puedeGenerar}
                    onClick={() => {
                      setError(null);
                      setSeleccion(a);
                    }}
                  >
                    Generar orden preventiva
                  </Button>
                )}
                {a.bloqueo && (
                  <p className="text-sm text-muted-foreground">{a.bloqueo}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
        {consulta.data?.length === 0 && (
          <p>No hay activos operativos para evaluar.</p>
        )}
      </ResultadoConsulta>
      <ConfirmDialog
        open={Boolean(seleccion)}
        title="Generar orden preventiva"
        description={`Se creará una solicitud para ${seleccion?.codigo ?? ""}.`}
        loading={saving}
        error={error}
        onConfirm={generar}
        onCancel={() => setSeleccion(null)}
      />
    </section>
  );
}
