# Plan: kitchen-sandbox · 01 Ukrainian plurals

## Goal

The library exports `pluralUk`, which picks the Ukrainian plural form for a number, and `formatCount`, which renders a number with that form ("5 кроків", "1,5 кроку"), both covered by tests that fail on broken code.

## Decisions

| Topic            | Decision                                                                                          | Why                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Plural rules     | Implement the CLDR cardinal rules for `uk` by hand; do not use `Intl.PluralRules` in library code | Hermes (React Native) has no `Intl.PluralRules`; the library must work there     |
| Test oracle      | Tests compare `pluralUk` with `new Intl.PluralRules("uk").select(n)` on Node                      | An independent source of truth, so tests are not written from the implementation |
| Forms            | `type PluralForms = { one: string; few: string; many: string; other: string }`                    | Matches CLDR categories for `uk`                                                 |
| Negative numbers | Use the absolute value                                                                            | "-1 крок" reads like "1 крок"                                                    |
| Non-integers     | Always `other`                                                                                    | CLDR `uk`: fractions take the `other` form ("1,5 кроку")                         |
| Invalid input    | `NaN` and infinities throw `RangeError`                                                           | A silent wrong form is worse than an error                                       |
| Number rendering | `formatCount` uses `Intl.NumberFormat("uk-UA", { maximumFractionDigits: 2 })`                     | Decimal comma and grouping as users expect; Hermes supports `Intl.NumberFormat`  |

## Context

Read before starting:

- `CLAUDE.md`
- `src/index.ts`
- CLDR plural rules for `uk` (cardinal): one — `n % 10 = 1` and `n % 100 ≠ 11`; few — `n % 10` in 2..4 and `n % 100` not in 12..14; many — `n % 10 = 0`, or `n % 10` in 5..9, or `n % 100` in 11..14; other — non-integers

## Boundaries

- May change: `src/**`
- Must not change: `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig*.json`, `eslint.config.js`, `.prettierrc.json`, `.claude/**`, `CLAUDE.md`
- New dependencies: not allowed

## Steps

### 1. `pluralUk`

Outcome: `src/plural.ts` exports `PluralForms` and `pluralUk(count: number, forms: PluralForms): string`, re-exported from `src/index.ts`.

Done when:

- [ ] `pluralUk` returns `forms.one` / `few` / `many` / `other` by the rules in Context, using the absolute value
- [ ] `NaN`, `Infinity` and `-Infinity` throw `RangeError`
- [ ] no `Intl.PluralRules` in `src/plural.ts`
- [ ] `src/index.ts` exports `pluralUk` and the `PluralForms` type
- [ ] checks pass

### 2. `formatCount`

Outcome: `src/format.ts` exports `formatCount(count: number, forms: PluralForms): string`, re-exported from `src/index.ts`.

Done when:

- [ ] returns the number rendered by `Intl.NumberFormat("uk-UA", { maximumFractionDigits: 2 })`, a regular space, then the form from `pluralUk`
- [ ] the form is chosen for the original number, not for the rounded rendering
- [ ] invalid input throws the same `RangeError` as `pluralUk`
- [ ] checks pass

Notes: the separator between number and word is a regular space (U+0020). Grouping inside the number is whatever `Intl.NumberFormat` produces; do not replace it.

### 3. Tests for steps 1–2

Outcome: `src/plural.test.ts` and `src/format.test.ts`; the scaffold test `src/index.test.ts` is removed.

Done when:

- [ ] `pluralUk` with forms `{ one: "крок", few: "кроки", many: "кроків", other: "кроку" }` checked on 0, 1, 2, 4, 5, 11, 12, 14, 21, 22, 25, 101, 111, 112, 1.5, -1, -21
- [ ] `pluralUk` agrees with `new Intl.PluralRules("uk").select(n)` for every integer 0..250 and for 0.5, 1.5, 2.25
- [ ] `RangeError` for `NaN`, `Infinity`, `-Infinity` in both functions
- [ ] `formatCount(5, forms)` is `"5 кроків"`, `formatCount(1.5, forms)` is `"1,5 кроку"`, and a case where rounding would change the form (`1.004`) keeps `other`
- [ ] control check: breaking the 11–14 rule in `pluralUk` makes at least one test fail; restore with `git restore`
- [ ] full suite passes 5 times in a row

## Gates

Level: L1

## Checks

Run at the end of every sub-step:

`pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build`

## Limits

- Review attempts per sub-step: 2
- Time per sub-step: 15 minutes
- Stop if no file is written for 3 minutes

## Out of scope

- Ordinal plurals ("1-й", "2-га") → not planned
- Other languages → not planned
- i18next integration → not planned

## Report

- PR link
- `progress.md` summary
- Draft "What went wrong" for the decision record: Symptom / Cause / Fix
