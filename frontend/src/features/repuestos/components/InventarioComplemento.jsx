import { useState } from "react";
import { useOutletContext } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import ResultadoConsulta from "@/components/shared/ResultadoConsulta";
import { useApiQuery } from "@/hooks/useApiQuery";
import { avanceService } from "@/services/avanceService";
import { getErrorMessage } from "@/utils/apiError";
import { formatDecimal } from "@/utils/format";
export default function InventarioComplemento({ id, version, onUpdated }) {
  const { user } = useOutletContext();
  const consulta = useApiQuery(
    (o) => avanceService.scoring(id, o),
    `scoring-${id}-${version}`,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  async function entrada(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const datos = new FormData(form);
    setSaving(true);
    setError(null);
    try {
      await avanceService.entrada(id, {
        cantidad: Number(datos.get("cantidad")),
        observacion: datos.get("observacion"),
      });
      toast.success("Entrada de stock registrada.");
      form.reset();
      onUpdated();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <CardTitle>Comparación de proveedores</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm">
            Mayor puntaje es mejor: precio 70% y plazo 30%. Cada criterio se
            normaliza entre las ofertas actuales.
          </p>
          <ResultadoConsulta consulta={consulta}>
            {consulta.data?.length === 0 ? (
              <p>No hay ofertas para comparar.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr>
                      <th>Proveedor</th>
                      <th>Precio</th>
                      <th>Días</th>
                      <th>Precio /100</th>
                      <th>Plazo /100</th>
                      <th>Total /100</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(consulta.data ?? []).map((p) => (
                      <tr
                        key={p.proveedorId}
                        className={
                          p.recomendado
                            ? "bg-emerald-50 font-medium text-emerald-950"
                            : "border-t"
                        }
                      >
                        <td className="p-2">
                          {p.nombre}
                          {p.recomendado ? " ✓ Recomendado" : ""}
                        </td>
                        <td>₡{formatDecimal(p.precio)}</td>
                        <td>{p.dias}</td>
                        <td>{p.puntajePrecio}</td>
                        <td>{p.puntajePlazo}</td>
                        <td>{p.puntajeTotal}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </ResultadoConsulta>
        </CardContent>
      </Card>
      {user.rol === "Administrador" && (
        <Card>
          <CardHeader>
            <CardTitle>Entrada de stock</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-3" onSubmit={entrada}>
              <label htmlFor="cantidad-entrada">Cantidad recibida *</label>
              <Input
                id="cantidad-entrada"
                name="cantidad"
                type="number"
                min="0.01"
                max="9999999999999"
                step="0.01"
                required
              />
              <label htmlFor="motivo-entrada">Observación *</label>
              <Input
                id="motivo-entrada"
                name="observacion"
                maxLength={500}
                required
                pattern="[^<>]*"
              />
              {error && (
                <p role="alert" className="text-destructive">
                  {error}
                </p>
              )}
              <Button disabled={saving}>
                {saving ? "Registrando..." : "Registrar entrada"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
