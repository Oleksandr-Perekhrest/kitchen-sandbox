# kitchen-sandbox

Small TypeScript library used to test-run the agent-kitchen plugin. Real code, real checks, no UI.

## Commands

- `pnpm format:check` — Prettier
- `pnpm lint` — ESLint (typescript-eslint strict)
- `pnpm typecheck` — `tsc --noEmit`
- `pnpm test` — Vitest, single run
- `pnpm build` — emits `dist/` from `src/`, tests excluded

Full check: `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build`

Before the first command of a session: `node -v && pnpm -v`. Do not run `nvm use` and do not look for pnpm through `npx`.

## Structure

```
src/
  index.ts          public exports only
  <module>.ts       one module per feature
  <module>.test.ts  unit tests next to the module
docs/stages/<stage>/plan.md   stage plans (kitchen)
```

## Conventions

- ESM, TypeScript strict with `noUncheckedIndexedAccess`. Relative imports carry the `.js` extension (`./plural.js`).
- Prettier with 4-space indentation; run `pnpm format` on changed files before committing.
- Vitest: import `describe`, `it`, `expect` explicitly from `vitest`.
- No new dependencies unless the plan explicitly allows them.
- Never silence checks: no `eslint-disable`, `@ts-ignore`, `@ts-expect-error`, `as any` or non-null assertions.
- Commits: Conventional Commits, staged file by file, never `git add -A`.
