# Progress: kitchen-sandbox · 04-relative-time

Plan: `plan.md` · Branch: `feat/04-relative-time` · Level: L2

Written by the chef. A fresh session must be able to resume from this file alone.

Brain files committed in `b4806f5` (`docs(04-relative-time): plan from the brain`).

## Step 1: `formatRelative`

Status: done

Breakdown (auto at L2):

- 1.1 Implement `formatRelative` in new `src/relative.ts` per every Decisions row (near zero, unit choice with `Math.round` carry, accusative form constants, `formatCount`, `RangeError`), and add one re-export line to `src/index.ts` · files: `src/relative.ts`, `src/index.ts` · check: plan Checks command — done `b528082` · review: pass (attempt 1/2)

Notes: near-zero threshold is the module constant `NEAR_ZERO_LIMIT` (useful for the threshold control check); form constants are `SECONDS_FORMS`, `MINUTES_FORMS`, `HOURS_FORMS`, `DAYS_FORMS`. Cook commit trailer says "Claude Sonnet 5.5" (cook model), not a defect.

## Step 2: Tests for `formatRelative`

Status: done

Breakdown (auto at L2):

- 2.1 Write `src/relative.test.ts`: exact outputs, grouping, Intl oracle for both signs, `RangeError`; run the four control checks with `git restore`; `pnpm test:repeat` · files: `src/relative.test.ts` · check: plan Checks command + `pnpm test:repeat` + control checks in the report — done `aee94f1` · review: pass (attempt 1/2)

Notes: control checks — floor → `-59.5` failed; "хвилина" → `-59.5` + minute oracle failed; threshold 1 → `±9.99` failed; swap → `0`, `-0`, `±9.99`, `-0.01` failed. 4 files, 349 tests; `test:repeat` passes.

## Stage

Status: done — all steps passed review. Merge gate Q1 open in `questions.md`; PR opened from `feat/04-relative-time`.
