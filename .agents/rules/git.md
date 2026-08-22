# Git workflow

- Never commit directly to `main` for feature work — branch first (`feat/…`, `fix/…`).
- Conventional commits: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`.
- One logical change per commit. No "wip" / "misc fixes" commits on shared branches.
- Open a PR for review before merging; don't force-push a branch others may have pulled.
- Keep `AGENTS.md` and `.agents/` in sync with reality — update them in the same PR that changes behavior they describe.
