import EstadoOrdenBadge from "@/features/ordenes/components/EstadoOrdenBadge";
const etapas = [
  { id: 0, texto: "Solicitud" },
  { id: 1, texto: "Diagnóstico" },
  { id: 2, texto: "Aprobación" },
  { id: 4, texto: "Ejecución" },
  { id: 6, texto: "Cierre" },
];
export default function ProgresoOrden({ estado }) {
  return (
    <div className="space-y-3 rounded-lg border bg-card p-4">
      <h2 className="font-medium">Seguimiento de la orden</h2>
      <EstadoOrdenBadge estado={estado} />
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {etapas.map((e) => (
          <li
            key={e.id}
            aria-current={
              e.id === estado || (estado === 5 && e.id === 4)
                ? "step"
                : undefined
            }
            className="rounded border p-2 text-sm aria-[current=step]:border-primary aria-[current=step]:bg-primary/10 aria-[current=step]:font-semibold"
          >
            {e.texto}
          </li>
        ))}
      </ol>
    </div>
  );
}
