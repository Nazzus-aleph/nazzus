# Skills

A skill is a reusable task playbook: a folder with a `SKILL.md` describing when
to use it and what steps to follow. This format is provider-agnostic — any
agent that can read files can follow it, and tools with native skill support
(e.g. Claude Code via `.claude/skills/`, symlinked here) auto-discover it.

## Format

```
skills/
└── <skill-name>/
    └── SKILL.md
```

`SKILL.md` frontmatter:

```yaml
---
name: skill-name
description: One line — what it's for and when to trigger it.
---
```

Body: numbered steps, commands, edge cases. See `example-skill/SKILL.md`.

## Adding a skill

1. `mkdir .agents/skills/<name>`
2. Write `SKILL.md` with frontmatter + steps.
3. Reference it from `AGENTS.md` if it should always be considered, or leave
   it here for agents to discover when relevant.
