# Decision draft: kitchen-sandbox · 04-relative-time

## What was done

- `b4806f5` — brain files for the stage (`docs/roadmap.md`, `docs/product.md`, `plan.md`).
- `b528082` — `src/relative.ts`: `formatRelative(seconds)` with near-zero words ("щойно" / "зараз", threshold constant `NEAR_ZERO_LIMIT`), unit choice by `Math.round` with carry (seconds → minutes → hours → days), four accusative form constants, numbers rendered through `formatCount`, `RangeError` naming `seconds` for non-finite input; one re-export line in `src/index.ts`.
- `aee94f1` — `src/relative.test.ts`: 19 exact outputs, grouping for `-864000000`, `Intl.RelativeTimeFormat("uk")` oracle for both signs over the plan's ranges, `RangeError` for `NaN` / `±Infinity`. All four control checks failed the expected tests and were restored with `git restore`.
- Checks and `pnpm test:repeat` pass (4 files, 349 tests). Each sub-step passed review on attempt 1; no retries, no escalations, no blocked actions.

## What went wrong

| Symptom | Cause | Fix |
| --- | --- | --- |
| One permission prompt during step 2 (`pnpm format:file … && pnpm vitest run … \| tail -30`) | The cook chained formatting with a targeted `pnpm vitest` run, which no allow rule covers | Remind cooks to run one command per Bash call and use only the plan's `Checks`; or allowlist `Bash(pnpm vitest *)` if targeted runs are wanted |
| Step 1 commit trailer says "Claude Sonnet 5.5" instead of the requested line | The cook wrote its own model into `Co-Authored-By` | Cosmetic; state the exact trailer as mandatory in the cook prompt |
| Test checks `RangeError` type only, not that the message names `seconds` | Step 2 "Done when" asks only for `RangeError` | Optional: future plans can require `toThrow(/seconds/)` |
