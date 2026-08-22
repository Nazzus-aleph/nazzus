# nazzus — frontend

Guía rápida para arrancar. Stack: **Next.js 16 (App Router) + React 19 +
TypeScript + Tailwind CSS v4**.

## Arrancar

Desde la raíz del repo (no desde acá — es un workspace de npm):

```bash
npm install          # una vez, instala frontend + backend
npm run dev:frontend # levanta http://localhost:3000
```

## Estructura

```
apps/frontend/src/
├── app/
│   ├── layout.tsx                  # layout raíz (html, body, fuentes, metadata)
│   ├── globals.css                  # Tailwind + estilos globales
│   └── (dashboard)/                  # route group — no agrega segmento a la URL
│       ├── layout.tsx                 # shell del dashboard: <Sidebar/> + children
│       ├── page.tsx                    # "/" — panel principal (lista + stats)
│       └── recibos/
│           └── [id]/
│               └── page.tsx             # "/recibos/:id" — detalle
├── components/
│   └── dashboard/
│       ├── Sidebar.tsx
│       ├── Topbar.tsx
│       ├── StatCard.tsx
│       └── DecisionBadge.tsx
├── lib/
│   └── api.ts                       # todos los fetch al backend viven acá
└── types/
    └── receipt.ts                    # tipos compartidos frontend (espejan el backend)
```

`(dashboard)` es un **route group** de Next.js: la carpeta entre paréntesis
no forma parte de la URL, solo agrupa rutas bajo un layout común. Todo lo que
sea parte del dashboard va adentro de esa carpeta.

## Cómo agregar una página

1. Carpeta nueva bajo `src/app/(dashboard)/`, nombre = el segmento de la URL.
2. `page.tsx` adentro, default export **async** si necesita datos del
   backend (Server Component — corre en el servidor, no en el browser).
3. Rutas dinámicas: carpeta entre corchetes, `[id]`. El param llega como
   `Promise` — hay que `await`earlo (Next 16).

Ejemplo real ya en el repo — `/recibos/[id]` (`src/app/(dashboard)/recibos/[id]/page.tsx`):

```tsx
import { getReceipt } from "@/lib/api";
import { notFound } from "next/navigation";

export default async function ReceiptDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const receipt = await getReceipt(id);
  if (!receipt) notFound();

  return <main>{/* ... */}</main>;
}
```

Página nueva, ej. `/proveedores`:

```
src/app/(dashboard)/proveedores/page.tsx
```

```tsx
export default async function ProveedoresPage() {
  return <main className="p-6">{/* ... */}</main>;
}
```

Aparece automático en el sidebar solo si agregás el link — no es automático,
editá `src/components/dashboard/Sidebar.tsx`.

## Cómo agregar un componente

`src/components/dashboard/<Nombre>.tsx` — un componente por archivo,
PascalCase, **named export** (no default — así queda igual que
`Sidebar`/`Topbar`/`StatCard`/`DecisionBadge` ya en el repo). Props tipadas
inline o con una interface si son varias.

Ejemplo real — `StatCard.tsx` (componente chico, presentacional, sin estado):

```tsx
export function StatCard({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-gray-900">{value}</p>
    </div>
  );
}
```

Uso, dentro de una página:

```tsx
import { StatCard } from "@/components/dashboard/StatCard";

<StatCard label="Aprobados" value={counts.aprobado} />;
```

Reglas:

- Componente usado en **una sola página** → co-localizalo ahí mismo en vez
  de `components/` (ej. algo específico de `recibos/[id]/page.tsx` puede
  vivir en esa misma carpeta).
- Componente reusable entre páginas → `src/components/dashboard/`.
- Si necesita `useState`/`onClick`/eventos del browser, agregá `"use client"`
  como primera línea del archivo — ninguno de los componentes actuales lo
  necesita (son todos Server Components, más simple y más rápido).
- Tipos que se comparten entre componentes/páginas → `src/types/`, no los
  redefinas en cada archivo (ver `src/types/receipt.ts`).

## Hablar con el backend

Backend corre en `http://localhost:4000` (ver `apps/backend`), CORS ya
habilitado. Todos los fetch viven en `src/lib/api.ts` — agregá una función
nueva ahí por cada endpoint, nunca `fetch` suelto dentro de un componente.

```ts
// src/lib/api.ts — ya existe, agregá funciones acá
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export async function getReceipts(): Promise<ReceiptWithDecision[]> {
  const res = await fetch(`${API_URL}/api/receipts`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to load receipts: ${res.status}`);
  return res.json();
}
```

`cache: "no-store"` porque los datos cambian por request — sin esto Next
cachea el fetch y ves datos viejos. Uso en una página (Server Component, se
llama directo con `await`, sin `useEffect`):

```tsx
import { getReceipts } from "@/lib/api";

export default async function Page() {
  const receipts = await getReceipts();
  return <main>{/* ... */}</main>;
}
```

## Estilos

Tailwind v4 vía `globals.css` (`@import "tailwindcss"`). Clases utilitarias
directo en el JSX — evitar CSS modules o styled-components salvo caso muy
puntual.

## Antes de commitear

```bash
npm run lint --workspace=@nazzus/frontend
npm run build:frontend   # atrapa errores de tipos que el dev server no marca
```

## Más contexto

- `.agents/context/project.md` — visión general del monorepo (raíz del repo)
- `.agents/rules/coding-standards.md` — reglas de código
- `AGENTS.md` (raíz) — instrucciones para agentes de IA, útil también como
  referencia rápida de comandos
