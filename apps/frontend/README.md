# nazzus — frontend

Quick guide to get started. Stack: **Next.js 16 (App Router) + React 19 +
TypeScript + Tailwind CSS v4**.

## Getting started

From the repo root (not from here — it's an npm workspace):

```bash
npm install          # once, installs frontend + backend
npm run dev:frontend # runs http://localhost:3000
```

## Structure

```
apps/frontend/src/
├── app/
│   ├── layout.tsx                  # root layout (html, body, fonts, metadata)
│   ├── globals.css                  # Tailwind + global styles
│   └── (dashboard)/                  # route group — doesn't add a URL segment
│       ├── layout.tsx                 # dashboard shell: <Sidebar/> + children
│       ├── page.tsx                    # "/" — main panel (list + stats)
│       └── receipts/
│           └── [id]/
│               └── page.tsx             # "/receipts/:id" — detail
├── components/
│   └── dashboard/
│       ├── Sidebar.tsx
│       ├── Topbar.tsx
│       ├── StatCard.tsx
│       └── DecisionBadge.tsx
├── lib/
│   └── api.ts                       # every fetch to the backend lives here
└── types/
    └── receipt.ts                    # shared frontend types (mirror the backend)
```

`(dashboard)` is a Next.js **route group**: the folder in parentheses isn't
part of the URL, it just groups routes under a shared layout. Everything
that's part of the dashboard goes inside that folder.

## How to add a page

1. New folder under `src/app/(dashboard)/`, named after the URL segment.
2. `page.tsx` inside, default export **async** if it needs data from the
   backend (Server Component — runs on the server, not in the browser).
3. Dynamic routes: folder in brackets, `[id]`. The param arrives as a
   `Promise` — you have to `await` it (Next 16).

Real example already in the repo — `/receipts/[id]` (`src/app/(dashboard)/receipts/[id]/page.tsx`):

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

New page, e.g. `/vendors`:

```
src/app/(dashboard)/vendors/page.tsx
```

```tsx
export default async function VendorsPage() {
  return <main className="p-6">{/* ... */}</main>;
}
```

It only shows up in the sidebar if you add the link yourself — it's not
automatic, edit `src/components/dashboard/Sidebar.tsx`.

## How to add a component

`src/components/dashboard/<Name>.tsx` — one component per file, PascalCase,
**named export** (not default — matches `Sidebar`/`Topbar`/`StatCard`/
`DecisionBadge` already in the repo). Typed props inline, or with an
interface if there are several.

Real example — `StatCard.tsx` (small, presentational, stateless component):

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

Usage, inside a page:

```tsx
import { StatCard } from "@/components/dashboard/StatCard";

<StatCard label="Approved" value={counts.approved} />;
```

Rules:

- Component used on **a single page** → co-locate it right there instead of
  in `components/` (e.g. something specific to `receipts/[id]/page.tsx` can
  live in that same folder).
- Component reused across pages → `src/components/dashboard/`.
- If it needs `useState`/`onClick`/browser events, add `"use client"` as the
  first line of the file — none of the current components need it (they're
  all Server Components, simpler and faster).
- Types shared across components/pages → `src/types/`, don't redefine them
  in each file (see `src/types/receipt.ts`).

## Talking to the backend

The backend runs on `http://localhost:4000` (see `apps/backend`), CORS is
already enabled. Every fetch lives in `src/lib/api.ts` — add a new function
there per endpoint, never a loose `fetch` inside a component.

```ts
// src/lib/api.ts — already exists, add functions here
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export async function getReceipts(): Promise<ReceiptWithDecision[]> {
  const res = await fetch(`${API_URL}/api/receipts`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to load receipts: ${res.status}`);
  return res.json();
}
```

`cache: "no-store"` because the data changes per request — without this
Next caches the fetch and you see stale data. Usage in a page (Server
Component, called directly with `await`, no `useEffect`):

```tsx
import { getReceipts } from "@/lib/api";

export default async function Page() {
  const receipts = await getReceipts();
  return <main>{/* ... */}</main>;
}
```

## Styling

Tailwind v4 via `globals.css` (`@import "tailwindcss"`). Utility classes
directly in JSX — avoid CSS modules or styled-components except for a very
specific case.

## Before committing

```bash
npm run lint --workspace=@nazzus/frontend
npm run build:frontend   # catches type errors the dev server doesn't flag
```

## More context

- `.agents/context/project.md` — monorepo overview (repo root)
- `.agents/rules/coding-standards.md` — coding standards
- `AGENTS.md` (root) — instructions for AI agents, also useful as a quick
  command reference
