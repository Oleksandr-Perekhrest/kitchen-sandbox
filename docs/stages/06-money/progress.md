# Progress: kitchen-sandbox · 06-money

Plan: `plan.md` · Branch: `feat/06-money` · Level: L3

Written by the chef. A fresh session must be able to resume from this file alone.

Stage: done — PR open, waiting for the merge gate (Q2).

## Step 1: `formatMoney`

Status: done

Breakdown (auto at L2–L3):

- 1.1 `src/money.ts` with `HRYVNIAS_FORMS`, `KOPECKS_FORMS` (not exported from index) and `formatMoney` implementing every Decisions row through `formatCount` only; one export line in `src/index.ts` · files: `src/money.ts` (new), `src/index.ts` · check: plan Checks command — done `6c367d4` · review: pass (attempt 1/2; Q1 format escalation resolved by the human in `f3ea869`)

## Step 2: Tests for `formatMoney`

Status: done

Breakdown (auto at L2–L3):

- 2.1 `src/money.test.ts` with every exact result, the -20000..20000 sweep, the exact error messages; control checks run and restored with `git restore`; `pnpm test:repeat`; no timeout override · files: `src/money.test.ts` (new) · check: plan Checks command, `pnpm test:repeat`, control checks in the cook report — done `f136236` · review: pass (attempt 1/2)

Notes:

- 35 tests: 21 exact strings, 9 sweep chunks (5000 integers each, last chunk only 20000), 5 `RangeError` cases. Suite 427/427; `pnpm test:repeat` 5/5.
- Controls a–d each failed the named tests and were restored; `src/money.ts` unchanged since `6c367d4`.
- The sweep is split into chunks because one 40001-iteration test ran ~4.6 s; the money test file still takes ~4.6 s in total (`formatCount` builds a new `Intl.NumberFormat` per call).
- Reviewer note: the sweep regex makes the space between the two parts optional, so it would accept "1 гривня1 копійка"; exact-string tests cover the shape for listed values.
