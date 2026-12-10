# Product: kitchen-sandbox

<!--
Written by the brain, kept current by later brain chats. English only.
Every topic has an answer or "Not needed, because …". The kitchen reads it as context; it never edits it.
-->

## Product

Goal: a small TypeScript library of Ukrainian formatting helpers (plural forms, counts, durations, relative time, duration parsing, money). It is also the test bed for agent-kitchen: every feature is built by the kitchen from a stage plan.

| Role                 | Can do                                                                                   |
| -------------------- | ---------------------------------------------------------------------------------------- |
| Library user (a dev) | Import pure functions from the package entry and get correct Ukrainian strings or values |

v1.0.0 includes: `pluralUk`, `formatCount`, `formatDuration` (done), `formatRelative`, `parseDuration`, `formatMoney`, a README that matches the code · Outside v1.0.0: other locales, `Date`-based helpers (`formatRelativeDate`), weeks / months / years in relative time, publishing to npm

## Platform

Library: ESM TypeScript package, Node >= 22.13. Runs wherever `Intl` with Ukrainian data is available. No runtime environments besides local development.

## Stack

| Layer        | Choice                                                 | Why                                                   |
| ------------ | ------------------------------------------------------ | ----------------------------------------------------- |
| Language     | TypeScript strict, `noUncheckedIndexedAccess`          | Type safety; already in place                         |
| Package      | pnpm, ESM, `tsc` build to `dist/`                      | Already in place                                      |
| Tests        | Vitest                                                 | Already in place                                      |
| Lint/format  | ESLint (typescript-eslint strict), Prettier (4 spaces) | Already in place                                      |
| Runtime deps | none; `Intl` only                                      | Keeps the library small; new dependencies need a plan |

Versions are already pinned in `package.json`; a plan that needs a new one checks the current version first.

## Data

Not needed, because the library is a set of pure functions with no storage, backend or users.

## Design

Not needed as visuals, because there is no UI. Public API instead:

- `pluralUk(n, forms)`, `formatCount(n, forms)`, `formatDuration(seconds, { largest })` — done in stages 01–03.
- `formatRelative(seconds)` — stage 04. Negative is past ("5 хвилин тому"), positive is future ("через 5 хвилин").
- `parseDuration(text)` — stage 05, the inverse of `formatDuration(seconds, { largest: 4 })`; whole seconds, nominative unit words, strict order from largest to smallest.
- `formatMoney(...)` — stage 06, hryvnias and kopecks.
- Every function is exported from `src/index.ts`; invalid input throws `RangeError` with a message that names the argument.

## Testing

Unit tests with Vitest next to each module. Tested: every exact output a plan lists, boundaries, invalid input, and an `Intl` oracle where one exists (`Intl.PluralRules`, `Intl.RelativeTimeFormat`). Each test step includes a control check (break the code → a named test fails) and `pnpm test:repeat`. No E2E or visual checks, because there is no UI.

## Security

Not needed beyond input validation, because the library has no auth, secrets, network or storage. Every public function validates its input and throws `RangeError`. Dependency audit (`pnpm audit`) runs in the final stage.

## Quality

Check command: `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build`

Conventional Commits, files staged one by one. No silencing of checks (see `CLAUDE.md`). CI and a `main` ruleset: not needed, because this is a sandbox; the kitchen runs the checks on every sub-step.

## Deploy

Not needed, because the package is private and not published.

## Process

Default level: L2 (stage 06 tries L3) · Releases and tags: not needed, because this is a sandbox · Final stage: audit and README, no tag.

## Risks

- `Intl` data differs between Node versions; oracle tests compare with `Intl` at runtime, so exact-string tests may need care on another Node.
- Stage 06 runs at L3 for the first time: fewer human stops, so its plan must be strict enough for the kitchen to finish alone.
