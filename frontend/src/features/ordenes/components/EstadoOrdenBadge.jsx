import { Badge } from "@/components/ui/badge";
import { estadosOrden } from "@/utils/ordenes";
const colores = {
  0: "border-sky-300 bg-sky-50 text-sky-900",
  1: "border-indigo-300 bg-indigo-50 text-indigo-900",
  2: "border-teal-300 bg-teal-50 text-teal-900",
  3: "border-red-300 bg-red-50 text-red-900",
  4: "border-blue-300 bg-blue-50 text-blue-900",
  5: "border-amber-300 bg-amber-50 text-amber-900",
  6: "border-emerald-300 bg-emerald-50 text-emerald-900",
  7: "border-slate-300 bg-slate-50 text-slate-800",
};
const iconos = ["◷", "✎", "✓", "×", "⚒", "!", "✓", "–"];
export default function EstadoOrdenBadge({ estado }) {
  return (
    <Badge variant="outline" className={colores[estado]}>
      <span aria-hidden="true">{iconos[estado] ?? "?"}</span>
      {estadosOrden[estado] ?? "Desconocido"}
    </Badge>
  );
}
