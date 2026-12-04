import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import HistorialPaginado from "@/components/shared/HistorialPaginado";
import { estadosActivo } from "@/utils/ordenes";
export default function ActivoHistorial({ activoId }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Historial del activo</CardTitle>
      </CardHeader>
      <CardContent>
        <HistorialPaginado id={activoId} activo estados={estadosActivo} />
      </CardContent>
    </Card>
  );
}
