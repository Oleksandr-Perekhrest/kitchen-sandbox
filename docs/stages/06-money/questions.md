# Questions: kitchen-sandbox · 06-money

The chef appends; the human answers under `Answer:`; the next `/kitchen:run` applies the answer and closes the question.

## Q1 · closed

Gate: escalation: Checks command cannot pass · Step 1.1

Question: `pnpm format:check` fails on `docs/stages/06-money/plan.md` (the brain's plan, not Prettier-formatted). The chef must not edit `plan.md` and the cook must not touch `docs/**`. How should the formatting failure be resolved?

Evidence: `pnpm format:check` → `[warn] docs/stages/06-money/plan.md`, no `src/` file flagged; plan committed as-is in `d9e8c69` (`docs(06-money): plan from the brain`). Cook commit `6c367d4` (`src/money.ts`, `src/index.ts`) passes lint, typecheck, test (392 passed) and build; not yet reviewed.

Kitchen suggests: change: the human runs `pnpm format:file docs/stages/06-money/plan.md` (Prettier only, no content change) and commits it as `docs(06-money): format plan`; the brain center formats plans before packaging.

Options: approve (the human formats the plan as suggested) | change: <what> | stop

Answer: approve

## Q2 · closed

Gate: merge · Step 2

Question: Stage 06-money is done and the PR is open. Approve it for merge?

Evidence: commits `6c367d4` (formatMoney), `f136236` (tests), both reviewed pass on attempt 1; Checks and `pnpm test:repeat` pass (427/427); `decision-draft.md`.

Kitchen suggests: approve (merge the PR)

Options: approve | change: <what> | stop

Answer: approve: merge
