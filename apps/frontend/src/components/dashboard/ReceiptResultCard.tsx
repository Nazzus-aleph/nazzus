import { DecisionBadge } from "@/components/dashboard/DecisionBadge";
import type { ReceiptWithDecision } from "@/types/receipt";

export function ReceiptResultCard({
  receipt,
}: {
  receipt: ReceiptWithDecision;
}) {
  const { extracted } = receipt;

  return (
    <div className="max-w-xl rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">
          Datos extraídos
        </h2>
        <DecisionBadge status={receipt.decision.status} />
      </div>

      <dl className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <dt className="text-gray-500">Proveedor</dt>
          <dd className="font-medium text-gray-900">
            {extracted.proveedor ?? "—"}
          </dd>
        </div>
        <div>
          <dt className="text-gray-500">Fecha</dt>
          <dd className="font-medium text-gray-900">
            {extracted.fecha ?? "—"}
          </dd>
        </div>
        <div>
          <dt className="text-gray-500">Monto</dt>
          <dd className="font-medium text-gray-900">
            {extracted.monto !== null
              ? `₡${extracted.monto.toLocaleString("es-CR")}`
              : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-gray-500">Categoría</dt>
          <dd className="font-medium text-gray-900">
            {extracted.categoria ?? "—"}
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="text-gray-500">Items</dt>
          <dd className="font-medium text-gray-900">
            {extracted.items.length > 0 ? extracted.items.join(", ") : "—"}
          </dd>
        </div>
      </dl>

      <div className="mt-6 border-t border-gray-100 pt-4">
        <p className="text-sm text-gray-500">Explicación</p>
        <p className="mt-1 text-gray-900">{receipt.decision.explanation}</p>
      </div>
    </div>
  );
}
