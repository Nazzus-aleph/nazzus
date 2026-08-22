# Project context

**Name:** nazzus
**Org:** Nazzus-aleph
**Purpose:** hackathon project (fill in real product goal here once defined).

## Stack

Monorepo, npm workspaces (`apps/*`).

- **Frontend** (`apps/frontend`): Next.js 16 (App Router, `src/` layout),
  React 19, TypeScript, Tailwind CSS v4.
- **Backend** (`apps/backend`): Express + TypeScript, runs via `tsx`, builds
  with `tsc`. Exposes `GET /health`.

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

## Status

Split into `apps/frontend` + `apps/backend` from the initial `create-next-app`
scaffold. Backend now serves `/api/receipts` (list/detail/create) backed by a
deterministic rules engine (`apps/backend/src/services/rulesEngine.ts`,
mirrors `reglas_negocio.json`). Frontend shows a dashboard: receipt list with
decision badges + stats, and a per-receipt detail view.

**Important — stack mismatch with the team's actual hackathon plan:**
`context/CONTEXTO-PROYECTO.md` (source of truth from the team, see there for
full detail) specifies **Python + Flask/FastAPI + tetherto-qvac-sdk (local
inference, no cloud AI)** and a plain-HTML frontend — not this TypeScript
Next.js/Express monorepo. This was a known, explicit decision to keep the
existing TS stack rather than restart in Python — flagged, not silently
ignored. The rules engine here is deliberately still pure code (no LLM call)
to stay as close as possible to the team's "deterministic decision, LLM only
extracts/explains" design, but there's no real OCR/QVAC integration — receipts
are seeded mock data. If the team later reconciles on one stack, expect this
repo to need one.
