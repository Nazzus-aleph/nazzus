export function Topbar({ title }: { title: string }) {
  return (
    <header className="border-b border-gray-200 bg-white px-6 py-4">
      <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
    </header>
  );
}
