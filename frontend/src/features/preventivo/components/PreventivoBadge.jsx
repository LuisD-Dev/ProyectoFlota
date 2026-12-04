import { Badge } from "@/components/ui/badge";
export default function PreventivoBadge({ estado }) {
  const color =
    estado === "Vencido"
      ? "border-red-300 bg-red-50 text-red-800"
      : estado === "Próximo"
        ? "border-amber-300 bg-amber-50 text-amber-900"
        : "border-slate-300 bg-slate-50 text-slate-700";
  return (
    <Badge variant="outline" className={color}>
      {estado === "Vencido" ? "⚠ " : estado === "Próximo" ? "◷ " : "• "}
      {estado}
    </Badge>
  );
}
