import Link from "next/link";
import { getReceipts } from "@/lib/api";
import { Topbar } from "@/components/dashboard/Topbar";
import { StatCard } from "@/components/dashboard/StatCard";
import { DecisionBadge } from "@/components/dashboard/DecisionBadge";
import type { DecisionStatus } from "@/types/receipt";

export default async function DashboardPage() {
  const receipts = await getReceipts();

  const counts = receipts.reduce<Record<DecisionStatus, number>>(
    (acc, r) => {
      acc[r.decision.status] += 1;
      return acc;
    },
    { aprobado: 0, revisar: 0, rechazado: 0, no_pude_leer: 0 },
  );

  return (
    <>
      <Topbar title="Panel de decisiones" />
      <main className="p-6">
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard label="Aprobados" value={counts.aprobado} />
          <StatCard label="A revisar" value={counts.revisar} />
          <StatCard label="Rechazados" value={counts.rechazado} />
          <StatCard label="Sin confianza" value={counts.no_pude_leer} />
        </div>

        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">Archivo</th>
                <th className="px-4 py-3 font-medium">Proveedor</th>
                <th className="px-4 py-3 font-medium">Monto</th>
                <th className="px-4 py-3 font-medium">Categoría</th>
                <th className="px-4 py-3 font-medium">Decisión</th>
              </tr>
            </thead>
            <tbody>
              {receipts.map((r) => (
                <tr
                  key={r.id}
                  className="border-b border-gray-100 last:border-0"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/recibos/${r.id}`}
                      className="font-medium text-gray-900 hover:underline"
                    >
                      {r.fileName}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {r.extracted.proveedor ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {r.extracted.monto !== null
                      ? `₡${r.extracted.monto.toLocaleString("es-CR")}`
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {r.extracted.categoria ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <DecisionBadge status={r.decision.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}
