# Questions: kitchen-sandbox · 01-plural-uk

The chef appends; the human answers under `Answer:`; the next `/kitchen:run` applies the answer and closes the question.

## Q1 · closed

Gate: step breakdown · Step 1

Question: Approve the breakdown of step 1 as a single sub-step (1.1: `src/plural.ts` + re-export from `src/index.ts`, one commit)?

Evidence: `docs/stages/01-plural-uk/progress.md` (Step 1 breakdown); `src/index.ts` is `export {};`; plan Gates level L1.

Kitchen suggests: approve. The step is small (one function, one type, one re-export) and fits easily into one cook context; splitting the re-export into its own commit adds review overhead for no gain.

Options: approve | change: <what> | stop

Answer: approve

## Q2 · closed

Gate: step breakdown · Step 2

Question: Approve the breakdown of step 2 as a single sub-step (2.1: `src/format.ts` with `formatCount` + re-export from `src/index.ts`, one commit)?

Evidence: `docs/stages/01-plural-uk/progress.md` (Step 2 breakdown); step 1 done in `c0134fa`, reviewer pass; plan Gates level L1.

Kitchen suggests: approve. One small function reusing `pluralUk`; calling `pluralUk` on the original number first covers both "form from the original number" and "same `RangeError`" in one place.

Options: approve | change: <what> | stop

Answer: approve

## Q3 · closed

Gate: step breakdown · Step 3

Question: Approve the breakdown of step 3 into two sub-steps (3.1: `src/plural.test.ts` + delete `src/index.test.ts` + control check; 3.2: `src/format.test.ts` + 5 consecutive suite runs)?

Evidence: `docs/stages/01-plural-uk/progress.md` (Step 3 breakdown); step 2 done in `d531384`, reviewer pass; plan Gates level L1.

Kitchen suggests: approve. One test file per commit keeps each cook context small; the control check targets `pluralUk`, so it sits with 3.1, and the 5-run stability check needs the full suite, so it sits with 3.2 as the last sub-step.

Options: approve | change: <what> | stop

Answer: approve

## Q4 · closed

Gate: tests review · Step 3

Question: Approve the step 3 tests (`src/plural.test.ts`, `src/format.test.ts`) and continue to the end of the plan (decision draft, push, PR)?

Evidence:

- `d6ba20b` test(plural): `src/plural.test.ts` (+71), `src/index.test.ts` deleted. 277 tests: 20 hand-written cases (0, 1, 2, 4, 5, 11, 12, 13, 14, 21, 22, 25, 101, 111, 112, 113, 114, 1.5, -1, -21); 254 oracle cases vs `Intl.PluralRules("uk")` (integers 0..250, 0.5, 1.5, 2.25); 3 `RangeError` cases. Reviewer: pass.
- Control check (uncommitted, 3.1): few-rule `(mod100 < 12 || mod100 > 14)` → `true` made 15 tests fail (explicit 12, 13, 14, 112, 113, 114; oracle 12–14, 112–114, 212–214); `git restore src/plural.ts`, tree clean.
- `23e353b` test(format): `src/format.test.ts` (+58). `5` → `"5 кроків"`; `1.5` → `"1,5 кроку"`; `1.004` → `"1 кроку"`; separator char code 32; `12345` equals `Intl.NumberFormat("uk-UA", { maximumFractionDigits: 2 })` output + `" кроків"`; 1/2/21/11 plain forms; `RangeError` for `NaN`, `±Infinity`. Reviewer: pass.
- Full suite: 2 files, 289 tests; 5/5 consecutive runs passed (cook), reviewer independently reran 5/5.

Kitchen suggests: approve. Every "Done when" item of step 3 is covered, expectations are literals or independent `Intl` oracles, and the control check proves the 11–14 rule is guarded. Optional follow-up (non-blocking): use a 7-digit number such as 1234567 in the grouping test.

Options: approve | change: <what> | stop

Answer: change: add a 7-digit grouping case 1234567 to src/format.test.ts

## Q5 · open

Gate: merge · Stage end

Question: Merge PR #1 (`feat/01-plural-uk` → `main`)? The kitchen never merges, so this is your call.

Evidence: https://github.com/Oleksandr-Perekhrest/kitchen-sandbox/pull/1; commits `c0134fa`, `d531384`, `d6ba20b`, `23e353b`, `dc027ce`, `69cfb09` (decision draft); every sub-step passed review on attempt 1; 290 tests; Checks pass; `docs/stages/01-plural-uk/decision-draft.md`.

Kitchen suggests: approve and merge yourself after reading the decision draft. The open items in the PR are non-blocking.

Options: approve | change: <what> | stop

Answer: approve
