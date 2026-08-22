# Coding standards

- TypeScript strict mode — no `any` unless justified with a comment.
- Functional React components only, hooks over classes.
- Co-locate route logic under `src/app/**`; shared code goes in `src/lib` or `src/components` (create as needed, keep flat until it hurts).
- Tailwind for styling — no inline `style=` unless dynamic value requires it.
- Run `npm run lint` before considering a change done.
- No unused exports, no dead code left "for later."
- Prefer editing existing files over creating new ones unless the task clearly needs a new module.
