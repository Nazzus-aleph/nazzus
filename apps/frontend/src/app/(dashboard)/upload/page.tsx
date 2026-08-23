"use client";

import { useState } from "react";
import { uploadReceipt } from "@/lib/api";
import { Topbar } from "@/components/dashboard/Topbar";
import { ReceiptResultCard } from "@/components/dashboard/ReceiptResultCard";
import type { ReceiptWithDecision } from "@/types/receipt";

export default function UploadReceiptPage() {
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ReceiptWithDecision | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;

    setSubmitting(true);
    setError(null);
    try {
      const receipt = await uploadReceipt(file);
      setResult(receipt);
    } catch {
      setError(
        "Could not process the receipt. Check that the backend is running and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setFile(null);
    setResult(null);
    setError(null);
  }

  return (
    <>
      <Topbar title="Upload receipt" />
      <main className="p-6">
        {!result ? (
          <form
            onSubmit={handleSubmit}
            className="max-w-xl rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
          >
            <label
              htmlFor="receipt-file"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Photo or PDF of the receipt
            </label>
            <input
              id="receipt-file"
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block w-full bg-white text-sm text-gray-700 file:mr-4 file:rounded-md file:border-0 file:bg-gray-100 file:px-4 file:py-2 file:text-sm file:font-medium file:text-gray-700 hover:file:bg-gray-200"
            />

            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={!file || submitting}
              className="mt-4 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {submitting ? "Processing…" : "Analyze receipt"}
            </button>
          </form>
        ) : (
          <div>
            <ReceiptResultCard receipt={result} />
            <button
              type="button"
              onClick={handleReset}
              className="mt-4 text-sm text-gray-500 hover:underline"
            >
              ← Upload another receipt
            </button>
          </div>
        )}
      </main>
    </>
  );
}
