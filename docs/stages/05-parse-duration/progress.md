# Progress: kitchen-sandbox · 05-parse-duration

Plan: `plan.md` · Branch: `feat/05-parse-duration` · Level: L2

Written by the chef. A fresh session must be able to resume from this file alone.

Brain files committed in `abd36e0`. `docs/stages/04-relative-time/questions.md` has an uncommitted human edit; not touched by the run.

## Step 1: `parseDuration`

Status: done

Breakdown (auto at L2):

- 1.1 Export the four form constants from `src/duration.ts`, implement `parseDuration` in new `src/parse-duration.ts` per every Decisions row, re-export from `src/index.ts` · files: `src/duration.ts`, `src/parse-duration.ts`, `src/index.ts` · check: plan Checks command; `git diff main -- src/duration.ts` shows only four `export` keywords — done `3822c6d` · review: pass (attempt 1/2)

Notes: totals summed as BigInt; error parts cut from original text by token position. Reviewer: the "too large" check runs after the whole text is read, so a later unreadable part wins ("cannot read"). Round trip at `Number.MAX_SAFE_INTEGER` verified by hand ("104 249 991 374 дні 7 годин 36 хвилин 31 секунда").

## Step 2: Tests for `parseDuration`

Status: done

Breakdown (auto at L2):

- 2.1 Write `src/parse-duration.test.ts` covering every "Done when" item of step 2 (exact results, round trip incl. `Number.MAX_SAFE_INTEGER`, rounding, exact error messages + `RangeError`), run the five control checks with `git restore`, run `pnpm test:repeat` · files: `src/parse-duration.test.ts` · check: plan Checks command, `pnpm test:repeat`, control checks reported — done `43ac0dd` · review: pass (attempt 1/2)

Notes: 43 tests; escapes written as `\u{A0}` / `\u{202F}` (accepted by the reviewer: no literal characters in the file). All five control checks failed the named tests.

## Stage

Status: done. Merge gate is Q1 in `questions.md`; `decision-draft.md` holds the summary.
