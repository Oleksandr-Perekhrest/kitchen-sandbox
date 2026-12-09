# Plan: kitchen-sandbox · 03 Days in durations

## Goal

`formatDuration` also renders days ("1 день 1 година 1 хвилина"), with `largest` extended to four units and tests updated for the new largest unit.

## Decisions

| Topic           | Decision                                                                                         | Why                                                             |
| --------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| Units           | Days, hours, minutes, seconds; a day is 86400 seconds                                            | Durations over a day read badly in hours ("25 годин")           |
| `largest`       | Default stays 3; allowed range becomes integers 1..4                                             | Existing calls keep their length; four parts are opt-in         |
| Behavior change | Inputs of 86400 s and more now start with days: `90000` is `"1 день 1 година"`, not `"25 годин"` | Deliberate; tests that assumed hours only are updated in step 2 |
| Days forms      | `{ one: "день", few: "дні", many: "днів", other: "дня" }`                                        | CLDR `uk` categories; `other` is for fractions ("1,5 дня")      |
| Everything else | Rounding, zero parts, rendering through `formatCount`, invalid input: unchanged from stage 02    | See `docs/stages/02-duration/plan.md`                           |

## Context

Read before starting:

- `CLAUDE.md`
- `src/duration.ts`, `src/duration.test.ts`
- `docs/stages/02-duration/plan.md`, `docs/stages/02-duration/decision-draft.md`

## Boundaries

- May change: `src/duration.ts`, `src/duration.test.ts`
- Must not change: everything else in `src/`, `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig*.json`, `eslint.config.js`, `.prettierrc.json`, `.prettierignore`, `.claude/**`, `CLAUDE.md`
- New dependencies: not allowed
- Tooling changes (scripts, configs, settings) made by the human between runs go in their own commit on the stage branch and are listed by the chef in the PR under "Outside the plan".

## Steps

### 1. Days in `formatDuration`

Outcome: `src/duration.ts` splits into days, hours, minutes and seconds and accepts `largest` 1..4.

Done when:

- [ ] behavior follows every row of Decisions
- [ ] the days forms object is a constant next to the other three
- [ ] `largest` of `5` throws `RangeError`; `4` is accepted
- [ ] the one stage 02 test whose meaning the new unit changes (`36000000` → `"10 000 годин"`) is replaced by `formatDuration(864000000)` equals `` `${new Intl.NumberFormat("uk-UA").format(10000)} днів` ``
- [ ] checks pass

Notes: this is the only test change allowed in this step. If any other existing test fails, it is a real problem: stop and report it. New tests for days come in step 2.

### 2. Tests for days

Outcome: `src/duration.test.ts` covers days, and tests from stage 02 match the new behavior.

Done when:

- [ ] exact outputs: `86400` → `"1 день"`, `90000` → `"1 день 1 година"`, `90061` → `"1 день 1 година 1 хвилина"`, `172800` → `"2 дні"`, `432000` → `"5 днів"`, `950400` → `"11 днів"`, `1814400` → `"21 день"`, `86399` → `"23 години 59 хвилин 59 секунд"`
- [ ] `largest`: `(90061, { largest: 4 })` → `"1 день 1 година 1 хвилина 1 секунда"`, `(129600, { largest: 1 })` → `"1 день"`, `RangeError` for `largest: 5`
- [ ] a test that the old hours-only grouping case now reads `formatDuration(36000000)` → `"416 днів 16 годин"`
- [ ] every stage 02 test except the one replaced in step 1 still passes unchanged
- [ ] control check, restored with `git restore`: making a day 3600 seconds makes the `86400` test fail
- [ ] `pnpm test:repeat` passes

Notes: add tests only; do not change stage 02 tests.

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

- Weeks, months → not planned
- A `smallest` option → not planned

## Report

- PR link
- `progress.md` summary
- Draft "What went wrong" for the decision record: Symptom / Cause / Fix
