# Project context

**Name:** nazzus
**Org:** Nazzus-aleph
**Purpose:** hackathon project (fill in real product goal here once defined).

## Stack

Monorepo, npm workspaces (`apps/*`). Matches the team's updated plan in
`context/CONTEXTO-PROYECTO.md` (PDF version — TypeScript + Next.js +
`@qvac/sdk`, not the earlier Python/Flask draft).

- **Frontend** (`apps/frontend`): Next.js 16 (App Router, `src/` layout),
  React 19, TypeScript, Tailwind CSS v4.
- **Backend** (`apps/backend`): Express + TypeScript, runs via `tsx`, builds
  with `tsc`. QVAC processing and the WooCommerce connection live here —
  server-side/Node only, per the team's non-negotiable rule (never in a
  `"use client"` component).
  - `@qvac/sdk` — local inference (OCR + Text Generation), no cloud calls.
    `npm run qvac:hello` (from `apps/backend`) runs a real local
    load-model → completion → unload smoke test.
  - `@woocommerce/woocommerce-rest-api` — `src/lib/woocommerce.ts` wraps it;
    `GET /api/pedidos` returns real orders, for cross-checking receipts
    against actual purchase orders (the track's flagship ask, not a mocked
    comparison). Local WooCommerce dev site: `chemas` (DDEV, see the
    juanpredev/chemas project) — `.env.local` (gitignored) holds
    `WOO_URL`/`WOO_CONSUMER_KEY`/`WOO_CONSUMER_SECRET`, generated via
    `wp eval` (WooCommerce's own key-hashing, see git history for the
    one-off command — `wp wc key` doesn't exist as a CLI subcommand).
  - Node must load with `--use-system-ca` (`npm run dev`/`start` already do)
    so it trusts ddev's local mkcert CA over HTTPS without disabling TLS
    verification.

## Structure

```
nazzus/
├── apps/
│   ├── frontend/       # @nazzus/frontend — Next.js app
│   │   └── src/app/     # App Router routes, layouts, pages
│   └── backend/        # @nazzus/backend — Express API
│       └── src/index.ts # entry point
├── package.json         # root — workspaces + cross-app scripts
├── AGENTS.md            # Canonical agent instructions (read first)
└── .agents/              # Shared context/rules/skills, provider-agnostic
    ├── context/           # Background docs (this file, architecture, decisions)
    ├── rules/             # Granular rule files agents must follow
    └── skills/            # Reusable task playbooks (SKILL.md per folder)
```

## Commands

```bash
npm install                # once, at repo root — installs both workspaces
npm run dev:frontend       # Next.js dev server
npm run dev:backend        # Express dev server (tsx watch), port 4000
npm run build:frontend
npm run build:backend
npm run lint                # lints all workspaces
```

## Status — Fase 0 (Setup) done

- `apps/frontend` + `apps/backend` split, dashboard shows receipt list with
  decision badges/stats + per-receipt detail (`/api/receipts`, mock data,
  deterministic rules engine mirroring `reglas_negocio.json` — LLM never
  decides, only extracts/explains, per the team's design).
- `@qvac/sdk` installed and proven working locally (`npm run qvac:hello`).
- WooCommerce connected for real: `chemas` DDEV site has products + 3 test
  orders, REST API keys generated, `GET /api/pedidos` returns them.

**Not done yet** (Fases 1-3, issues #5-#7 on the
[GitHub Project](https://github.com/orgs/Nazzus-aleph/projects/1)): actual
OCR on a receipt image, structuring the OCR output into
`{proveedor,fecha,monto,categoria,items}`, and wiring the rules engine to
compare against real WooCommerce orders (today it only checks
`reglas_negocio.json`). Receipts on the dashboard are still seeded mock data.
