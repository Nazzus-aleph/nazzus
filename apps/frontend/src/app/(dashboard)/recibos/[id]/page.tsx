import Link from "next/link";
import { notFound } from "next/navigation";
import { getReceipt } from "@/lib/api";
import { Topbar } from "@/components/dashboard/Topbar";
import { DecisionBadge } from "@/components/dashboard/DecisionBadge";

export default async function ReceiptDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const receipt = await getReceipt(id);
  if (!receipt) notFound();

  const { extracted } = receipt;

  return (
    <>
      <Topbar title={receipt.fileName} />
      <main className="p-6">
        <Link
          href="/"
          className="mb-4 inline-block text-sm text-gray-500 hover:underline"
        >
          ← Volver al panel
        </Link>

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
                {extracted.items.length > 0
                  ? extracted.items.join(", ")
                  : "—"}
              </dd>
            </div>
          </dl>

          <div className="mt-6 border-t border-gray-100 pt-4">
            <p className="text-sm text-gray-500">Explicación</p>
            <p className="mt-1 text-gray-900">{receipt.decision.explanation}</p>
          </div>
        </div>
      </main>
    </>
  );
}
