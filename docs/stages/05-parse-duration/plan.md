# Plan: kitchen-sandbox · 05-parse-duration

## Goal

`parseDuration(text)` is exported from the package and turns Ukrainian duration text such as "1 день 2 години 5 секунд" into a whole number of seconds; `parseDuration(formatDuration(s, { largest: 4 }))` returns `Math.round(s)` for every non-negative `s` up to `Number.MAX_SAFE_INTEGER`.

## Decisions

| Topic                 | Decision                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Why                                                                                                                                        |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Signature             | `parseDuration(text: string): number`; throws on invalid input; no non-throwing variant                                                                                                                                                                                                                                                                                                                                                                                                        | A `tryParseDuration` wrapper can be added later in a few lines; not needed for v1.0.0                                                      |
| Round trip            | Holds with `formatDuration(s, { largest: 4 })`, not with the default `largest: 3`                                                                                                                                                                                                                                                                                                                                                                                                              | The default drops parts: `formatDuration(90061)` is "1 день 1 година 1 хвилина" (90060)                                                    |
| Units and forms       | Days 86400 s, hours 3600 s, minutes 60 s, seconds 1 s. A unit word is any of the four nominative forms used by `formatDuration`: день / дні / днів / дня, година / години / годин, хвилина / хвилини / хвилин, секунда / секунди / секунд                                                                                                                                                                                                                                                      | Same words as the formatter; no second copy of the forms                                                                                   |
| Form agreement        | Not checked: any form of a unit with any number ("5 день", "1 годин" are accepted)                                                                                                                                                                                                                                                                                                                                                                                                             | A parser, not a grammar check                                                                                                              |
| Accusative forms      | "хвилину", "годину", "секунду" are unknown units and throw. "день" is accepted because its accusative equals the nominative                                                                                                                                                                                                                                                                                                                                                                    | Duration, not relative time; "через …" and "… тому" are outside the stage                                                                  |
| Short units           | Not accepted ("год", "хв", "с" throw)                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Human decision; possible `05.1` later                                                                                                      |
| Numbers               | Non-negative integers only, digits 0-9; leading zeros allowed ("05 хвилин" → 300). No sign, no fractions ("1,5 години" throws)                                                                                                                                                                                                                                                                                                                                                                 | `formatDuration` never outputs fractions; round trip stays exact                                                                           |
| Digit grouping        | A number is one token of digits, or a token of 1 to 3 digits followed by tokens of exactly 3 digits ("10 000", "1 000 000"). A first token longer than 3 digits does not take groups ("1000 000 днів" throws on "000")                                                                                                                                                                                                                                                                         | `Intl.NumberFormat("uk-UA")` groups with U+00A0 on Node 22 and U+202F on other ICU versions; strict groups stop "1 0 секунд" reading as 10 |
| Whitespace and case   | Leading and trailing whitespace is ignored. Tokens are separated by any run of whitespace (`\s+`, which includes U+00A0 and U+202F). Units compare case-insensitively ("1 ГОДИНА" → 3600)                                                                                                                                                                                                                                                                                                      | Human decision                                                                                                                             |
| Separators            | Only whitespace between parts; "і", "та" and commas are not accepted ("1 година, 5 хвилин" throws on "година,")                                                                                                                                                                                                                                                                                                                                                                                | Human decision                                                                                                                             |
| Order                 | Units strictly from largest to smallest; a unit after an equal or smaller one throws. This covers repeated units                                                                                                                                                                                                                                                                                                                                                                               | One rule for order and repeats                                                                                                             |
| Zero                  | Zero is accepted in any part: "0 секунд" → 0, "0 днів" → 0, "1 година 0 хвилин" → 3600                                                                                                                                                                                                                                                                                                                                                                                                         | Consistent with no form or overflow checks                                                                                                 |
| Overflow inside units | Accepted: "90 хвилин" → 5400                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Human decision                                                                                                                             |
| Maximum               | A total above `Number.MAX_SAFE_INTEGER` throws                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Results stay exact integers                                                                                                                |
| Error type            | `RangeError` for every invalid input, like the rest of the library                                                                                                                                                                                                                                                                                                                                                                                                                             | `docs/product.md`: invalid input throws `RangeError` naming the argument                                                                   |
| Error messages        | Empty or whitespace-only: `` `text must be a Ukrainian duration, got ${JSON.stringify(text)}` ``. Unreadable part: `` `text must be a Ukrainian duration, cannot read ${JSON.stringify(part)} in ${JSON.stringify(text)}` ``. Too large: `` `text must be at most 9007199254740991 seconds, got ${JSON.stringify(text)}` `` (the number is `Number.MAX_SAFE_INTEGER`)                                                                                                                          | Human decision: the message names the whole text and the first part that could not be read                                                 |
| Which part is named   | Reading goes left to right; `part` is the first place it fails, quoted exactly as written in `text` (original case and whitespace): a token that is not a number where a number is expected ("-5", "1,5", "хвилин"); a number with no unit after it, with its groups ("5", "10 000"); a token that is not a unit where a unit is expected ("хв", "хвилину", "0" in "1 0 секунд", "година,"); for an order or repeat error, the whole part, number and unit ("1 година" in "5 хвилин 1 година") | Exact messages make the tests exact                                                                                                        |
| Forms source          | `src/duration.ts` adds `export` to `DAYS_FORMS`, `HOURS_FORMS`, `MINUTES_FORMS`, `SECONDS_FORMS` and nothing else; they are not re-exported from `src/index.ts`. `src/parse-duration.ts` imports them                                                                                                                                                                                                                                                                                          | One source of the unit words; the round-trip tests catch any drift                                                                         |
| Module                | New `src/parse-duration.ts`; re-exported from `src/index.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                   | One module per feature (`CLAUDE.md`)                                                                                                       |

## Context

Read before starting:

- `CLAUDE.md`
- `src/duration.ts`, `src/format.ts`, `src/plural.ts`, `src/index.ts`
- `src/duration.test.ts`, `src/relative.test.ts` (test style)
- `docs/stages/04-relative-time/decision-draft.md`
- `docs/product.md`

## Boundaries

- May change: `src/parse-duration.ts` (new), `src/parse-duration.test.ts` (new), `src/index.ts` (one added export line), `src/duration.ts` (only the word `export` before the four form constants)
- Must not change: `src/plural.ts`, `src/format.ts`, `src/relative.ts`, the logic of `src/duration.ts`, every existing `*.test.ts`, `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig*.json`, `eslint.config.js`, `.prettierrc.json`, `.prettierignore`, `.claude/**`, `CLAUDE.md`, `docs/roadmap.md`, `docs/product.md`
- New dependencies: not allowed
- Tooling changes (scripts, configs, settings) made by the human between runs go in their own commit on the stage branch and are listed by the chef in the PR under "Outside the plan".

## Steps

No existing behavior changes: no existing test changes; any failure of an existing test is a stop.

### 1. `parseDuration`

Outcome: `src/parse-duration.ts` exports `parseDuration`, implemented by every row of Decisions; `src/duration.ts` exports its four form constants; `src/index.ts` re-exports `parseDuration`.

Done when:

- [ ] behavior follows every row of Decisions
- [ ] unit words come only from the four constants imported from `src/duration.ts`; no unit word is written in `src/parse-duration.ts`
- [ ] `git diff main -- src/duration.ts` shows only the four added `export` keywords
- [ ] `import { parseDuration } from "./index.js"` works
- [ ] checks pass

### 2. Tests for `parseDuration`

Outcome: `src/parse-duration.test.ts` would fail on broken grouping, order, case handling, unit sizes or error messages.

Done when:

- [ ] exact results: `"0 секунд"` → 0, `"0 днів"` → 0, `"1 секунда"` → 1, `"59 секунд"` → 59, `"1 хвилина"` → 60, `"1 година"` → 3600, `"1 день"` → 86400, `"1 день 2 години 5 секунд"` → 93605, `"2 дні 3 хвилини"` → 172980, `"1 година 0 хвилин"` → 3600, `"90 хвилин"` → 5400, `"5 день"` → 432000, `"05 хвилин"` → 300, `"  1  ГОДИНА   30 хвилин "` → 5400, `"10000 днів"` → 864000000, `"1 000 секунд"` → 1000, `"1\u00A0000 секунд"` → 1000, `"1\u202F000 секунд"` → 1000, `"1 000 000 секунд"` → 1000000
- [ ] round trip: `parseDuration(formatDuration(s, { largest: 4 }))` equals `s` for every integer `s` from 0 to 7200, for every `s` from 7201 to 200000 in steps of 61, and for 59, 60, 3599, 3600, 86399, 86400 and 864000000 (the last one goes through `Intl` grouping)
- [ ] rounding: `parseDuration(formatDuration(86399.6, { largest: 4 }))` equals 86400
- [ ] exact error messages, each checked as the whole message string so both the part and the text are verified: `""` → `text must be a Ukrainian duration, got ""`; `"   "` → `text must be a Ukrainian duration, got "   "`; `"5 хв"` → `text must be a Ukrainian duration, cannot read "хв" in "5 хв"`; `"1 год"` → `… cannot read "год" in "1 год"`; `"5"` → `… cannot read "5" in "5"`; `"10 000"` → `… cannot read "10 000" in "10 000"`; `"хвилин"` → `… cannot read "хвилин" in "хвилин"`; `"-5 хвилин"` → `… cannot read "-5" in "-5 хвилин"`; `"+5 хвилин"` → `… cannot read "+5" in "+5 хвилин"`; `"1,5 години"` → `… cannot read "1,5" in "1,5 години"`; `"1 хвилину"` → `… cannot read "хвилину" in "1 хвилину"`; `"1 годину"` → `… cannot read "годину" in "1 годину"`; `"1 секунду"` → `… cannot read "секунду" in "1 секунду"`; `"1 ХВИЛИНУ"` → `… cannot read "ХВИЛИНУ" in "1 ХВИЛИНУ"`; `"5 хвилин 1 година"` → `… cannot read "1 година" in "5 хвилин 1 година"`; `"1 хвилина 2 хвилини"` → `… cannot read "2 хвилини" in "1 хвилина 2 хвилини"`; `"0 хвилин 1 година"` → `… cannot read "1 година" in "0 хвилин 1 година"`; `"1 0 секунд"` → `… cannot read "0" in "1 0 секунд"`; `"1000 000 днів"` → `… cannot read "000" in "1000 000 днів"`; `"1 година і 5 хвилин"` → `… cannot read "і" in "1 година і 5 хвилин"`; `"1 година, 5 хвилин"` → `… cannot read "година," in "1 година, 5 хвилин"`; `"999999999999 днів"` → `text must be at most 9007199254740991 seconds, got "999999999999 днів"`. Here `…` stands for `text must be a Ukrainian duration,` and is written out in full in the test
- [ ] every error case also throws `RangeError`
- [ ] control checks, each restored with `git restore`: removing the order check makes the `"5 хвилин 1 година"` and `"1 хвилина 2 хвилини"` tests fail; allowing groups of any length makes the `"1 0 секунд"` test fail; removing the case folding makes the `"  1  ГОДИНА   30 хвилин "` test fail; an hour of 3660 s makes the round-trip test fail; quoting the lower-cased part makes the `"1 ХВИЛИНУ"` test fail
- [ ] the whole test file runs within Vitest's default 5 s test timeout, with no timeout override
- [ ] `pnpm test:repeat` passes

Notes: write the strings with U+00A0 and U+202F as `\u00A0` and `\u202F` escapes in the test source, not as literal characters.

## Gates

Level: L2

Add: none

Remove: none

## Checks

Run at the end of every sub-step:

`pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build`

## Limits

- Review attempts per sub-step: 2
- Time per sub-step: 15 minutes
- Stop if no file is written for 3 minutes

## Out of scope

- Fractions ("1,5 години") → possible `05.1`, not planned
- Short units ("год", "хв", "с") → possible `05.1`, not planned
- Accusative forms and relative text ("через 5 хвилин", "5 хвилин тому") → not planned
- Conjunctions and commas between parts → not planned
- Non-throwing `tryParseDuration` → not planned
- Exporting the form constants from `src/index.ts` → not planned

## Report

- PR link(s)
- `progress.md` summary
- Draft "What went wrong" for the decision record: Symptom / Cause / Fix
