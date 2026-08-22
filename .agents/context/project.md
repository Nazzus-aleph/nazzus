# Project context

**Name:** nazzus
**Org:** Nazzus-aleph
**Purpose:** hackathon project (fill in real product goal here once defined).

## Stack

- Next.js 16 (App Router, `src/` layout)
- React 19
- TypeScript
- Tailwind CSS v4
- ESLint (flat config)

## Structure

```
nazzus/
├── src/app/          # App Router routes, layouts, pages
├── public/            # Static assets
├── AGENTS.md          # Canonical agent instructions (read first)
└── .agents/           # Shared context/rules/skills, provider-agnostic
    ├── context/        # Background docs (this file, architecture, decisions)
    ├── rules/          # Granular rule files agents must follow
    └── skills/         # Reusable task playbooks (SKILL.md per folder)
```

## Status

Fresh scaffold from `create-next-app`. No product logic yet — update this file
as real features/architecture land.
