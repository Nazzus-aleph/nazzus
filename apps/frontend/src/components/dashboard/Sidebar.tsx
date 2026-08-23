import Link from "next/link";

export function Sidebar() {
  return (
    <aside className="w-56 shrink-0 border-r border-gray-200 bg-white px-4 py-6">
      <div className="mb-6 px-2 text-lg font-bold text-gray-900">
        ReciboIA
      </div>
      <nav className="flex flex-col gap-1">
        <Link
          href="/"
          className="rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          Recibos
        </Link>
        <Link
          href="/subir"
          className="rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          Subir recibo
        </Link>
        <Link
          href="/chat"
          className="rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          Chat
        </Link>
      </nav>
    </aside>
  );
}
