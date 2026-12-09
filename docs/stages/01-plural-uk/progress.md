# Progress: kitchen-sandbox · 01-plural-uk

Plan: `plan.md` · Branch: `feat/01-plural-uk` · Level: L1

Written by the chef. A fresh session must be able to resume from this file alone.

## Step 1: `pluralUk`

Status: done

Breakdown (approved 2026-12-09, Q1):

- 1.1 Create `src/plural.ts` exporting `type PluralForms = { one; few; many; other }` and `pluralUk(count, forms)`: hand-written CLDR `uk` cardinal rules on `Math.abs(count)`, non-integers → `other`, `NaN`/`±Infinity` → `RangeError`, no `Intl.PluralRules`; re-export `pluralUk` and `type PluralForms` from `src/index.ts` · files: `src/plural.ts` (new), `src/index.ts` · check: plan Checks command passes; `grep -n "PluralRules" src/plural.ts` finds nothing; reviewer reads the rules against plan Context — done `c0134fa` · review: pass (attempt 1/2)

Notes: `pluralUk` checks `Number.isFinite` first (throws `RangeError`), then `Math.abs`, then non-integer → `other`; `many` is the fall-through for integers. Step 3 tests should cover 11–14 and 111–114 explicitly (reviewer note). `-0` → `many` (correct per abs rule). The scaffold test `src/index.test.ts` stays until step 3.

## Step 2: `formatCount`

Status: done

Breakdown (approved 2026-12-09, Q2):

- 2.1 Create `src/format.ts` exporting `formatCount(count: number, forms: PluralForms): string`: call `pluralUk(count, forms)` on the original `count` first (so invalid input throws the same `RangeError` and the form is chosen for the unrounded number), render the number with `new Intl.NumberFormat("uk-UA", { maximumFractionDigits: 2 }).format(count)` without altering its grouping, join with a regular space U+0020; re-export `formatCount` from `src/index.ts` · files: `src/format.ts` (new), `src/index.ts` · check: plan Checks command passes; reviewer confirms form computed from the original number, U+0020 separator, no post-processing of the formatted number — done `d531384` · review: pass (attempt 1/2)

Notes: the cook's first Checks run failed `format:check` only on chef-owned `questions.md` (trailing blank line left after the human's answer); the chef removed it and the full Checks passed. Reviewer asks step 3 to cover: 1.004 keeps `other`, U+0020 separator, large-number grouping compared against `Intl.NumberFormat` output (not a hardcoded space), `RangeError` for invalid input, plain one/few/many cases.

## Step 3: Tests for steps 1–2

Status: done

Breakdown (approved 2026-12-09, Q3):

- 3.1 Create `src/plural.test.ts` and delete `src/index.test.ts`. Tests with forms `{ one: "крок", few: "кроки", many: "кроків", other: "кроку" }`: explicit expected forms for 0, 1, 2, 4, 5, 11, 12, 14, 21, 22, 25, 101, 111, 112, 1.5, -1, -21 (plus 13, 113, 114 per step 1 reviewer note); oracle agreement with `new Intl.PluralRules("uk").select(n)` for every integer 0..250 and 0.5, 1.5, 2.25 (`Intl.PluralRules` allowed in tests only); `RangeError` for `NaN`, `Infinity`, `-Infinity`. Control check (uncommitted): break the 11–14 rule in `src/plural.ts`, confirm at least one test fails, `git restore src/plural.ts`, report the failing test names · files: `src/plural.test.ts` (new), `src/index.test.ts` (delete) · check: plan Checks pass; control check output in the cook report — done `d6ba20b` · review: pass (attempt 1/2) · 277 tests; control check (few-rule `mod100 < 12 || mod100 > 14` → `true`) failed 15 tests (explicit 12–14, 112–114; oracle 12–14, 112–114, 212–214), restored
- 3.2 Create `src/format.test.ts`: `formatCount(5, forms)` is `"5 кроків"`, `formatCount(1.5, forms)` is `"1,5 кроку"`, `formatCount(1.004, forms)` ends with the `other` form; separator is U+0020; a large number's rendering equals `new Intl.NumberFormat("uk-UA", { maximumFractionDigits: 2 }).format(n)` (no hardcoded grouping char); `RangeError` for `NaN`, `Infinity`, `-Infinity`. Then run the full suite 5 times in a row and report each result · files: `src/format.test.ts` (new) · check: plan Checks pass; 5 consecutive `pnpm test` passes in the cook report — done `23e353b` · review: pass (attempt 1/2) · suite 2 files / 289 tests; 5/5 runs passed (cook), reviewer reran 5/5
- 3.3 (added by Q4 answer) Add a 7-digit grouping case to `src/format.test.ts`: `formatCount(1234567, forms)` equals `new Intl.NumberFormat("uk-UA", { maximumFractionDigits: 2 }).format(1234567)` + `" кроків"` (no hardcoded grouping char) · files: `src/format.test.ts` · check: plan Checks pass — done `dc027ce` · review: pass (attempt 1/2) · 290 tests; reviewer note (non-blocking): the test does not assert that a group separator is present, by the Intl-oracle decision

Gate after step: "tests review" (L1) — raised as Q4, answered `change: add a 7-digit grouping case 1234567 to src/format.test.ts` → sub-step 3.3, then continue to end of plan.

Notes: reviewer suggestions (non-blocking): grouping test uses 12345; a 7-digit value (1234567) would exercise grouping more firmly. `lookup` in `plural.test.ts` maps `zero`/`two` to `other` via `default` (unreachable for `uk`). Cook in 3.1 ran `pnpm exec prettier --write` once instead of `pnpm format` (no effect on the file).

## Next

All steps are done (3.3 `dc027ce` added per Q4). `decision-draft.md` committed (`69cfb09`), branch pushed, PR https://github.com/Oleksandr-Perekhrest/kitchen-sandbox/pull/1 opened. Gate "merge" raised as Q5; the human merges. Stage complete.
