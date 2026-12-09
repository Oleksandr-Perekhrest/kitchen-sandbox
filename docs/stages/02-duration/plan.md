# Plan: kitchen-sandbox · 02 Durations

## Goal

The library exports `formatDuration`, which renders a number of seconds in Ukrainian ("1 година 1 хвилина 1 секунда"), built on `formatCount`, with tests that fail on broken code.

## Decisions

| Topic         | Decision                                                                                                             | Why                                                                                                    |
| ------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Signature     | `formatDuration(seconds: number, options?: { largest?: number }): string`                                            | Seconds are what timers and APIs give                                                                  |
| Rounding      | Round the input to whole seconds with `Math.round` first, then split into hours, minutes, seconds                    | 59.6 s must read "1 хвилина", not "60 секунд"                                                          |
| Units         | Hours, minutes, seconds; no days                                                                                     | Enough for the use case; days are out of scope                                                         |
| Zero parts    | Omitted; a total of 0 renders `"0 секунд"`                                                                           | "1 година 0 хвилин" reads wrong                                                                        |
| `largest`     | Default 3. Keeps at most that many **non-zero** parts, from the largest unit down; the rest are dropped, not rounded | Predictable: 3599 s with `largest: 1` is "59 хвилин", 3601 s with `largest: 2` is "1 година 1 секунда" |
| Rendering     | Each part through `formatCount` with the forms below; parts joined with a regular space                              | Reuses the tested plural and number rendering                                                          |
| Invalid input | `RangeError` for negative, `NaN`, infinite seconds, and for `largest` that is not an integer 1..3                    | A silent wrong duration is worse than an error                                                         |

Forms:

- hours: `{ one: "година", few: "години", many: "годин", other: "години" }`
- minutes: `{ one: "хвилина", few: "хвилини", many: "хвилин", other: "хвилини" }`
- seconds: `{ one: "секунда", few: "секунди", many: "секунд", other: "секунди" }`

## Context

Read before starting:

- `CLAUDE.md`
- `src/plural.ts`, `src/format.ts`, `src/index.ts`
- `docs/stages/01-plural-uk/decision-draft.md`

## Boundaries

- May change: `src/**`
- Must not change: `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig*.json`, `eslint.config.js`, `.prettierrc.json`, `.prettierignore`, `.claude/**`, `CLAUDE.md`
- New dependencies: not allowed
- Tooling changes (scripts, configs, settings) made by the human between runs go in their own commit on the stage branch and are listed by the chef in the PR under "Outside the plan".

## Steps

### 1. `formatDuration`

Outcome: `src/duration.ts` exports `formatDuration`, re-exported from `src/index.ts`.

Done when:

- [ ] behavior follows every row of Decisions
- [ ] the three forms objects live in `src/duration.ts` as constants, not inline in calls
- [ ] each part is rendered by `formatCount`; no own number formatting
- [ ] checks pass

### 2. Tests for step 1

Outcome: `src/duration.test.ts`.

Done when:

- [ ] exact outputs: `0` → `"0 секунд"`, `1` → `"1 секунда"`, `59.6` → `"1 хвилина"`, `60` → `"1 хвилина"`, `61` → `"1 хвилина 1 секунда"`, `3600` → `"1 година"`, `3661` → `"1 година 1 хвилина 1 секунда"`, `7322` → `"2 години 2 хвилини 2 секунди"`, `660` → `"11 хвилин"`, `75600` → `"21 година"`
- [ ] `largest`: `(3599, { largest: 1 })` → `"59 хвилин"`, `(3661, { largest: 2 })` → `"1 година 1 хвилина"`, `(3601, { largest: 2 })` → `"1 година 1 секунда"`
- [ ] grouping: `formatDuration(36000000)` equals `` `${new Intl.NumberFormat("uk-UA").format(10000)} годин` `` (no hardcoded separator)
- [ ] `RangeError` for `-1`, `NaN`, `Infinity`, and `largest` of `0`, `4`, `1.5`
- [ ] control checks, each restored with `git restore`: rounding replaced by `Math.floor` makes the `59.6` test fail; zero parts not omitted makes the `3600` test fail
- [ ] `pnpm test:repeat` passes

## Gates

Level: L2

## Checks

Run at the end of every sub-step:

`pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build`

## Limits

- Review attempts per sub-step: 2
- Time per sub-step: 15 minutes
- Stop if no file is written for 3 minutes

## Out of scope

- Days, weeks → not planned
- Short forms ("1 год 5 хв") → not planned
- Parsing durations from text → not planned

## Report

- PR link
- `progress.md` summary
- Draft "What went wrong" for the decision record: Symptom / Cause / Fix
