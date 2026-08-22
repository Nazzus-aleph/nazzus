<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# nazzus — agent instructions

This is the canonical instructions file for any AI coding agent working in
this repo (Claude Code, Cursor, Copilot, Gemini CLI, Codex, etc.). Provider-
specific files (`CLAUDE.md`, `GEMINI.md`, `.cursor/rules/`,
`.github/copilot-instructions.md`) just point back here — edit this file,
not those.

## Context, rules, skills

- `.agents/context/` — project/product/architecture background. Read
  `.agents/context/project.md` first.
- `.agents/rules/` — mandatory rules (coding standards, git workflow). Follow
  all files in this folder.
- `.agents/skills/` — reusable task playbooks (`SKILL.md` per folder). Check
  here before doing multi-step or repeated tasks; add new ones as they come up.

## Monorepo

`apps/frontend` (Next.js) and `apps/backend` (Express) are separate npm
workspaces — see `.agents/context/project.md` for the full layout.

## Commands

```bash
npm install                # root — installs both workspaces
npm run dev:frontend       # Next.js dev server
npm run dev:backend        # Express dev server, port 4000
npm run build:frontend
npm run build:backend
npm run lint                # lints all workspaces
```

## Ground rules

- Don't touch the `nextjs-agent-rules` block above — Next.js regenerates it.
- Keep `.agents/context/project.md` accurate as the project evolves.
- See `.agents/rules/*.md` for coding standards and git workflow — treat them
  as required, not optional.
