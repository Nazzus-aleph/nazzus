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
scaffold. Backend is a bare Express skeleton (`/health` only) — no real routes
yet. Frontend and backend don't talk to each other yet; wire up API calls
(base URL, CORS already enabled backend-side) as features land.
