import type { DecisionStatus } from "@/types/receipt";

const LABELS: Record<DecisionStatus, string> = {
  approved: "Approved",
  review: "Needs review",
  rejected: "Rejected",
  unreadable: "Could not read with confidence",
};

const STYLES: Record<DecisionStatus, string> = {
  approved: "bg-green-100 text-green-800 border-green-300",
  review: "bg-yellow-100 text-yellow-800 border-yellow-300",
  rejected: "bg-red-100 text-red-800 border-red-300",
  unreadable: "bg-gray-100 text-gray-700 border-gray-300",
};

const ICONS: Record<DecisionStatus, string> = {
  approved: "✅",
  review: "⚠️",
  rejected: "❌",
  unreadable: "🔍",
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
