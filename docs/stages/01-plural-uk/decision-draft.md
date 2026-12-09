# Decision draft: kitchen-sandbox · 01-plural-uk

Plan: `plan.md` · Branch: `feat/01-plural-uk` · Level: L1

## What was done

- Step 1, `pluralUk` (`c0134fa`): `src/plural.ts` exports `PluralForms` and `pluralUk`. The CLDR `uk` cardinal rules are written by hand and use the absolute value. Non-integers return `other`. `NaN` and `±Infinity` throw `RangeError`. There is no `Intl.PluralRules`. Both are re-exported from `src/index.ts`.
- Step 2, `formatCount` (`d531384`): `src/format.ts` takes the form from `pluralUk` on the original number and renders the number with `Intl.NumberFormat("uk-UA", { maximumFractionDigits: 2 })`. A U+0020 space joins the two. It is re-exported from `src/index.ts`.
- Step 3, tests:
  - `d6ba20b`: `src/plural.test.ts` has explicit cases, an `Intl.PluralRules("uk")` oracle check for integers 0..250 and 0.5, 1.5, 2.25, and `RangeError` cases. The scaffold `src/index.test.ts` was removed.
  - `23e353b`: `src/format.test.ts` covers rendering, form choice for 1.004, the U+0020 separator, grouping and `RangeError`.
  - `dc027ce`: adds the 7-digit grouping case 1234567, as the human asked in Q4.
  - Control check: breaking the 11–14 rule made 15 tests fail.
  - The suite passed 5 runs in a row: 2 files, 290 tests at the end.
- Gates: Q1–Q3 (step breakdowns) were approved. Q4 (tests review) was approved with a change, which became sub-step 3.3. Every sub-step passed review on attempt 1 of 2.

## What went wrong

| Symptom | Cause | Fix |
| --- | --- | --- |
| The cook's first Checks run in 2.1 failed `format:check` | The chef-owned `questions.md` kept a trailing blank line after the human's answer, and stage files were inside the Prettier scope | The chef removed the line. `b447e31` keeps the kitchen stage files out of format checks |
| In 3.1 the cook ran `pnpm exec prettier --write` instead of a project script | The project had no script for formatting a single file | `2f40fe9` adds `format:file` (and `test:repeat`). Cook prompts now name `pnpm format:file <path>` |
| The tests review gate (Q4) asked for one more change instead of a plain approval | The 3.2 grouping test used a 5-digit number (12345), which tests grouping only lightly. The reviewer flagged this as non-blocking, but the breakdown did not include it | Sub-step 3.3 added 1234567 (`dc027ce`). Breakdowns should take up reviewer follow-ups before the gate |

No hook blocks, alerts, retries or escalations happened in this stage.

## Open items

- Non-blocking: the grouping test compares with the `Intl` oracle and does not check that a group separator is present. If a runtime has no grouping, the test still passes. This is acceptable under the oracle decision.
- Non-blocking: `lookup` in `plural.test.ts` maps the `zero` and `two` categories to `other` through a `default` branch, which `uk` never reaches.
