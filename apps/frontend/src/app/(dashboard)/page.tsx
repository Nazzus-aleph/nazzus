import Link from "next/link";
import { getReceipts } from "@/lib/api";
import { Topbar } from "@/components/dashboard/Topbar";
import { StatCard } from "@/components/dashboard/StatCard";
import { DecisionBadge } from "@/components/dashboard/DecisionBadge";
import { formatAmount } from "@/lib/format";
import type { DecisionStatus } from "@/types/receipt";

export default async function DashboardPage() {
  const receipts = await getReceipts();

  const counts = receipts.reduce<Record<DecisionStatus, number>>(
    (acc, r) => {
      acc[r.decision.status] += 1;
      return acc;
    },
    { approved: 0, review: 0, rejected: 0, unreadable: 0 },
  );

  return (
    <>
      <Topbar title="Decision panel" />
      <main className="p-6">
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard label="Approved" value={counts.approved} />
          <StatCard label="Needs review" value={counts.review} />
          <StatCard label="Rejected" value={counts.rejected} />
          <StatCard label="Unreadable" value={counts.unreadable} />
        </div>

        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">File</th>
                <th className="px-4 py-3 font-medium">Vendor</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Decision</th>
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
                      href={`/receipts/${r.id}`}
                      className="font-medium text-gray-900 hover:underline"
                    >
                      {r.fileName}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {r.extracted.vendor ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {formatAmount(r.extracted.amount, r.extracted.currency)}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {r.extracted.category ?? "—"}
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
