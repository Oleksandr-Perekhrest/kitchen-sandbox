# Progress: kitchen-sandbox · 01-plural-uk

Plan: `plan.md` · Branch: `feat/01-plural-uk` · Level: L1

Written by the chef. A fresh session must be able to resume from this file alone.

## Step 1: `pluralUk`

Status: done

Breakdown (approved 2026-12-09, Q1):

- 1.1 Create `src/plural.ts` exporting `type PluralForms = { one; few; many; other }` and `pluralUk(count, forms)`: hand-written CLDR `uk` cardinal rules on `Math.abs(count)`, non-integers → `other`, `NaN`/`±Infinity` → `RangeError`, no `Intl.PluralRules`; re-export `pluralUk` and `type PluralForms` from `src/index.ts` · files: `src/plural.ts` (new), `src/index.ts` · check: plan Checks command passes; `grep -n "PluralRules" src/plural.ts` finds nothing; reviewer reads the rules against plan Context — done `c0134fa` · review: pass (attempt 1/2)

Notes: `pluralUk` checks `Number.isFinite` first (throws `RangeError`), then `Math.abs`, then non-integer → `other`; `many` is the fall-through for integers. Step 3 tests should cover 11–14 and 111–114 explicitly (reviewer note). `-0` → `many` (correct per abs rule). The scaffold test `src/index.test.ts` stays until step 3.

## Step 2: `formatCount`

Status: in-progress

Breakdown (awaiting approval, Q2):

- 2.1 Create `src/format.ts` exporting `formatCount(count: number, forms: PluralForms): string`: call `pluralUk(count, forms)` on the original `count` first (so invalid input throws the same `RangeError` and the form is chosen for the unrounded number), render the number with `new Intl.NumberFormat("uk-UA", { maximumFractionDigits: 2 }).format(count)` without altering its grouping, join with a regular space U+0020; re-export `formatCount` from `src/index.ts` · files: `src/format.ts` (new), `src/index.ts` · check: plan Checks command passes; reviewer confirms form computed from the original number, U+0020 separator, no post-processing of the formatted number — pending

## Step 3: Tests for steps 1–2

Status: pending
