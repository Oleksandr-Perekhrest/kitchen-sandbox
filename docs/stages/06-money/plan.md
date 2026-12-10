# Plan: kitchen-sandbox · 06-money

## Goal

`formatMoney(kopecks)` is exported from the package and renders a whole number of kopecks as Ukrainian words, for example `formatMoney(123450)` → "1 234 гривні 50 копійок" (the group separator is whatever `formatCount` produces, U+00A0 on Node 22). This is the first stage built at L3: the plan fixes every output and message, so the kitchen can finish without a human stop.

## Decisions

| Topic                     | Decision                                                                                                                                                                                                                           | Why                                                                                                           |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Signature                 | `formatMoney(kopecks: number): string`                                                                                                                                                                                             | Integer kopecks avoid float errors (`1.005 * 100` is 100.49999…); no rounding is needed at all                |
| Valid input               | Any `Number.isSafeInteger(kopecks)` value, negative included. Everything else (fractions, `NaN`, `±Infinity`, `2 ** 53`) throws                                                                                                    | Results stay exact                                                                                            |
| Error                     | `RangeError` with the message `` `kopecks must be a safe integer, got ${String(kopecks)}` ``. There is one error case only, so no precedence rule is needed                                                                        | `docs/product.md`: invalid input throws `RangeError` naming the argument                                      |
| Output style              | Words only: hryvnias part, a single space, kopecks part; each part is `formatCount(value, forms)`                                                                                                                                  | Same building blocks as `formatDuration`; the short "1 234,50 ₴" style is one `Intl` call and is out of scope |
| Forms                     | `HRYVNIAS_FORMS`: one "гривня", few "гривні", many "гривень", other "гривні". `KOPECKS_FORMS`: one "копійка", few "копійки", many "копійок", other "копійки". Both live in `src/money.ts` and are not exported from `src/index.ts` | Input is an integer, so `other` is never chosen; it is filled for the `PluralForms` type                      |
| Split                     | `abs = Math.abs(kopecks)`, `hryvnias = Math.floor(abs / 100)`, `rest = abs % 100`                                                                                                                                                  | Integer arithmetic on a safe integer is exact                                                                 |
| Zero parts                | A part equal to zero is skipped: 500 → "5 гривень", 50 → "50 копійок". When both are zero (input `0` or `-0`) the result is "0 гривень"                                                                                            | Human decision; same idea as `formatDuration` dropping zero parts                                             |
| Sign                      | The result starts with "-" (U+002D, hyphen-minus) only when `kopecks < 0`; `-0` gives "0 гривень" with no sign. The sign is added in front of the whole string, never passed to `formatCount` or `Intl`                            | `Intl.NumberFormat("uk-UA").format(-0)` returns "-0"; forms of a negative number must not decide anything     |
| Forms of negative amounts | Forms and numbers come from the absolute values: -101 → "-1 гривня 1 копійка"                                                                                                                                                      | Human decision                                                                                                |
| Other currencies          | Not supported                                                                                                                                                                                                                      | Outside v1.0.0 in `docs/product.md`                                                                           |
| Module                    | New `src/money.ts`; re-exported from `src/index.ts`                                                                                                                                                                                | One module per feature (`CLAUDE.md`)                                                                          |

## Context

Read before starting:

- `CLAUDE.md`
- `src/format.ts`, `src/plural.ts`, `src/duration.ts`, `src/index.ts`
- `src/duration.test.ts`, `src/relative.test.ts` (test style)
- `docs/stages/05-parse-duration/decision-draft.md`
- `docs/product.md`

## Boundaries

- May change: `src/money.ts` (new), `src/money.test.ts` (new), `src/index.ts` (one added export line)
- Must not change: every other file in `src/`, every existing `*.test.ts`, `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig*.json`, `eslint.config.js`, `.prettierrc.json`, `.prettierignore`, `.claude/**`, `CLAUDE.md`, `docs/roadmap.md`, `docs/product.md`
- New dependencies: not allowed
- Tooling changes (scripts, configs, settings) made by the human between runs go in their own commit on the stage branch and are listed by the chef in the PR under "Outside the plan".

## Steps

No existing behavior changes: no existing test changes; any failure of an existing test is a stop.

### 1. `formatMoney`

Outcome: `src/money.ts` exports `formatMoney`, implemented by every row of Decisions; `src/index.ts` re-exports it.

Done when:

- [ ] behavior follows every row of Decisions
- [ ] numbers and forms are rendered only through `formatCount` from `src/format.ts`; `src/money.ts` does not call `Intl` or `pluralUk` directly
- [ ] `import { formatMoney } from "./index.js"` works
- [ ] checks pass

Notes: run one command per Bash call; check behavior only through tests and the Checks command, not through ad-hoc `node -e` probes.

### 2. Tests for `formatMoney`

Outcome: `src/money.test.ts` would fail on a wrong split, a wrong sign, a wrong form or a zero part that is not skipped.

Done when:

- [ ] exact results, each compared as a whole string (the group separator is written as the brace escape `\u{A0}`, never as the bare character or a four-digit escape): `0` → "0 гривень"; `-0` → "0 гривень"; `1` → "1 копійка"; `2` → "2 копійки"; `5` → "5 копійок"; `11` → "11 копійок"; `21` → "21 копійка"; `50` → "50 копійок"; `100` → "1 гривня"; `101` → "1 гривня 1 копійка"; `122` → "1 гривня 22 копійки"; `500` → "5 гривень"; `550` → "5 гривень 50 копійок"; `2500` → "25 гривень"; `123450` → "1\u{A0}234 гривні 50 копійок"; `-1` → "-1 копійка"; `-50` → "-50 копійок"; `-101` → "-1 гривня 1 копійка"; `-550` → "-5 гривень 50 копійок"; `Number.MAX_SAFE_INTEGER` → "90\u{A0}071\u{A0}992\u{A0}547\u{A0}409 гривень 91 копійка"; `-Number.MAX_SAFE_INTEGER` → "-90\u{A0}071\u{A0}992\u{A0}547\u{A0}409 гривень 91 копійка"
- [ ] sweep: for every integer `k` from -20000 to 20000 the test reads the output back (an optional leading "-", then an optional number followed by a hryvnia form, then an optional number followed by a kopeck form, numbers with U+00A0 removed) and rebuilds `k`; every word after a number is the form `pluralUk` picks for that number; the output never has two spaces in a row; a part with the number 0 appears only in the output "0 гривень" for `k = 0`
- [ ] exact error messages, each checked as the whole message string and as `RangeError`: `1.5` → "kopecks must be a safe integer, got 1.5"; `NaN` → "kopecks must be a safe integer, got NaN"; `Infinity` → "kopecks must be a safe integer, got Infinity"; `-Infinity` → "kopecks must be a safe integer, got -Infinity"; `2 ** 53` → "kopecks must be a safe integer, got 9007199254740992"
- [ ] control checks, each restored with `git restore`: passing the signed value to `formatCount` instead of adding the sign apart makes the `-0` and `-101` tests fail; not skipping zero kopecks makes the `500` test fail; `% 10` instead of `% 100` for the kopecks makes the sweep fail; dropping the "0 гривень" case for zero makes the `0` test fail
- [ ] the whole test file runs within Vitest's default 5 s test timeout, with no timeout override
- [ ] `pnpm test:repeat` passes

Notes: write U+00A0 only as the brace escape `\u{A0}` in the test source. Run one command per Bash call; check behavior only through tests and the Checks command.

## Gates

Level: L3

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

- Short style "1 234,50 грн" / "₴" → not planned; `Intl.NumberFormat` with `style: "currency"` covers it
- Decimal hryvnias as input → not planned; callers convert to kopecks
- Other currencies → outside v1.0.0
- "мінус" as a word → not planned
- `parseDuration` error-precedence test (open item from 05) → 07-final

## Report

- PR link(s)
- `progress.md` summary
- Draft "What went wrong" for the decision record: Symptom / Cause / Fix
