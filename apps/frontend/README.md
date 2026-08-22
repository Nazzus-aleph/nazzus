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
apps/frontend/
├── src/
│   └── app/                # App Router — cada carpeta = una ruta
│       ├── layout.tsx        # layout raíz (html, body, providers globales)
│       ├── page.tsx          # ruta "/"
│       ├── globals.css       # estilos globales + Tailwind
│       └── favicon.ico
├── public/                  # assets estáticos, servidos en "/"
├── next.config.ts
├── tsconfig.json
├── eslint.config.mjs
└── postcss.config.mjs       # config de Tailwind
```

Carpetas que todavía no existen pero vas a crear a medida que crece el
proyecto (seguí esta convención, no inventes otra):

```
src/
├── app/
│   ├── page.tsx              # "/"
│   └── dashboard/
│       └── page.tsx          # "/dashboard"
├── components/               # componentes reutilizables (no ligados a una ruta)
├── lib/                      # helpers, fetch de API, utils
└── hooks/                    # custom hooks
```

## Cómo agregar una página

1. Carpeta nueva bajo `src/app/`, nombre = el segmento de la URL.
2. `page.tsx` adentro con un default export de componente React.
3. Layout compartido (nav, sidebar) → `layout.tsx` en esa misma carpeta o en
   una superior si aplica a varias rutas.

Ejemplo — página `/eventos`:

```
src/app/eventos/page.tsx
```

## Cómo agregar un componente

`src/components/<Nombre>.tsx`, un componente por archivo, PascalCase. Si un
componente solo lo usa una página, puede vivir junto a esa página en vez de
en `components/` (co-locate) — usalo cuando no se comparte en ningún otro lado.

## Hablar con el backend

Backend corre en `http://localhost:4000` (ver `apps/backend`), CORS ya
habilitado. Centralizá los fetch en `src/lib/api.ts` (crearlo cuando haga
falta el primer llamado) en vez de hacer `fetch` suelto en cada componente.

```ts
// src/lib/api.ts (ejemplo)
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export async function getHealth() {
  const res = await fetch(`${API_URL}/health`);
  return res.json();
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
