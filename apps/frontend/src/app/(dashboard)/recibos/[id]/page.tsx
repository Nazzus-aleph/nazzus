import Link from "next/link";
import { notFound } from "next/navigation";
import { getReceipt } from "@/lib/api";
import { Topbar } from "@/components/dashboard/Topbar";
import { ReceiptResultCard } from "@/components/dashboard/ReceiptResultCard";

export default async function ReceiptDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const receipt = await getReceipt(id);
  if (!receipt) notFound();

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

        <ReceiptResultCard receipt={receipt} />
      </main>
    </>
  );
}
