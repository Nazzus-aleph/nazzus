import type { DecisionStatus } from "@/types/receipt";

const LABELS: Record<DecisionStatus, string> = {
  aprobado: "Aprobado",
  revisar: "Revisar",
  rechazado: "Rechazado",
  no_pude_leer: "No pude leer con confianza",
};

const STYLES: Record<DecisionStatus, string> = {
  aprobado: "bg-green-100 text-green-800 border-green-300",
  revisar: "bg-yellow-100 text-yellow-800 border-yellow-300",
  rechazado: "bg-red-100 text-red-800 border-red-300",
  no_pude_leer: "bg-gray-100 text-gray-700 border-gray-300",
};

const ICONS: Record<DecisionStatus, string> = {
  aprobado: "✅",
  revisar: "⚠️",
  rechazado: "❌",
  no_pude_leer: "🔍",
};

export function DecisionBadge({ status }: { status: DecisionStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-sm font-medium ${STYLES[status]}`}
    >
      <span aria-hidden>{ICONS[status]}</span>
      {LABELS[status]}
    </span>
  );
}
