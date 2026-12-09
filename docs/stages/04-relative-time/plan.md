# Plan: kitchen-sandbox · 04-relative-time

## Goal

`formatRelative(seconds)` is exported from the package and renders a signed number of seconds as Ukrainian relative time in one unit: "5 хвилин тому", "через 2 дні", "щойно", "зараз".

## Decisions

| Topic                    | Decision                                                                                                                                                                                                                                                                                                 | Why                                                                                                                                 |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Signature                | `formatRelative(seconds: number): string`; negative is past, positive is future                                                                                                                                                                                                                          | Pure and deterministic, no clock; `formatRelativeDate(date, now)` is out of scope                                                   |
| Wording                  | Past: `` `${count} тому` ``; future: `` `через ${count}` ``; `count` is `formatCount(n, forms)`                                                                                                                                                                                                          | Matches `Intl.RelativeTimeFormat("uk", { numeric: "always" })`                                                                      |
| Near zero                | `-10 < seconds < 0` → `"щойно"`; `0 <= seconds < 10` → `"зараз"`, `-0` included (`-0 < 0` is false). `-10` and `10` already use seconds                                                                                                                                                                  | Human decision; below 10 s the exact number is noise, and "щойно" reads only as past                                                |
| Units                    | Seconds, minutes (60 s), hours (3600 s), days (86400 s); no weeks, months or years                                                                                                                                                                                                                       | Months and years need a calendar; days are exact                                                                                    |
| Unit choice and rounding | Let `a = Math.abs(seconds)`. Take the first unit whose rounded count is below its limit: `Math.round(a)` < 60 → seconds; `Math.round(a / 60)` < 60 → minutes; `Math.round(a / 3600)` < 24 → hours; otherwise days with `Math.round(a / 86400)`                                                           | `Math.round` with carry: 59.6 minutes is "1 годину", never "60 хвилин"                                                              |
| Forms (accusative)       | seconds `{ one: "секунду", few: "секунди", many: "секунд", other: "секунди" }`; minutes `{ one: "хвилину", few: "хвилини", many: "хвилин", other: "хвилини" }`; hours `{ one: "годину", few: "години", many: "годин", other: "години" }`; days `{ one: "день", few: "дні", many: "днів", other: "дня" }` | After "тому" / "через" Ukrainian takes the accusative ("1 хвилину тому"); the `duration.ts` forms are nominative and are not reused |
| No special words         | No "вчора", "завтра"; "щойно" and "зараз" only as in the Near zero row                                                                                                                                                                                                                                   | Human decision; "1 день тому" is consistent with the other units                                                                    |
| Invalid input            | `NaN`, `Infinity`, `-Infinity` throw `RangeError` with a message that names `seconds`                                                                                                                                                                                                                    | Same convention as `formatDuration`                                                                                                 |
| Module                   | New `src/relative.ts`; forms are module constants; re-exported from `src/index.ts`                                                                                                                                                                                                                       | One module per feature (`CLAUDE.md`)                                                                                                |

## Context

Read before starting:

- `CLAUDE.md`
- `src/plural.ts`, `src/format.ts`, `src/duration.ts`, `src/index.ts`
- `src/duration.test.ts` (test style)
- `docs/stages/01-plural-uk/decision-draft.md` (the `Intl` oracle approach)
- `docs/product.md`

## Boundaries

- May change: `src/relative.ts` (new), `src/relative.test.ts` (new), `src/index.ts` (one added export line)
- Must not change: `src/plural.ts`, `src/format.ts`, `src/duration.ts`, every existing `*.test.ts`, `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig*.json`, `eslint.config.js`, `.prettierrc.json`, `.prettierignore`, `.claude/**`, `CLAUDE.md`, `docs/roadmap.md`, `docs/product.md`
- New dependencies: not allowed
- Tooling changes (scripts, configs, settings) made by the human between runs go in their own commit on the stage branch and are listed by the chef in the PR under "Outside the plan".

## Steps

No existing behavior changes: no existing test changes; any failure of an existing test is a stop.

### 1. `formatRelative`

Outcome: `src/relative.ts` exports `formatRelative`, implemented by every row of Decisions, and `src/index.ts` re-exports it.

Done when:

- [ ] behavior follows every row of Decisions
- [ ] the four accusative form objects are module constants in `src/relative.ts`
- [ ] the number is rendered only through `formatCount`; `Intl.RelativeTimeFormat` is not used in `src/relative.ts`
- [ ] `import { formatRelative } from "./index.js"` works
- [ ] checks pass

### 2. Tests for `formatRelative`

Outcome: `src/relative.test.ts` would fail on broken unit choice, rounding, forms or sign.

Done when:

- [ ] exact outputs: `0` → `"зараз"`, `-0` → `"зараз"`, `9.99` → `"зараз"`, `-9.99` → `"щойно"`, `-0.01` → `"щойно"`, `10` → `"через 10 секунд"`, `-10` → `"10 секунд тому"`, `21` → `"через 21 секунду"`, `-59.4` → `"59 секунд тому"`, `-59.5` → `"1 хвилину тому"`, `90` → `"через 2 хвилини"`, `-3576` → `"1 годину тому"`, `3599.4` → `"через 1 годину"`, `-5399` → `"1 годину тому"`, `5400` → `"через 2 години"`, `-75600` → `"21 годину тому"`, `-84600` → `"1 день тому"`, `-86399` → `"1 день тому"`, `129600` → `"через 2 дні"`
- [ ] grouping: `formatRelative(-864000000)` equals `` `${new Intl.NumberFormat("uk-UA").format(10000)} днів тому` ``
- [ ] oracle: for both signs, `formatRelative(±n * size)` equals `new Intl.RelativeTimeFormat("uk", { numeric: "always" }).format(±n, unit)` for seconds n = 10..59, minutes n = 1..59, hours n = 1..23, days n = 1..400
- [ ] `RangeError` for `NaN`, `Infinity`, `-Infinity`
- [ ] control checks, each restored with `git restore`: `Math.floor` instead of `Math.round` makes the `-59.5` test fail; the nominative minute form (`"хвилина"`) makes the `-59.5` and oracle tests fail; a threshold of 1 instead of 10 makes the `9.99` and `-9.99` tests fail; swapping "щойно" and "зараз" makes the `0` and `-9.99` tests fail
- [ ] `pnpm test:repeat` passes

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

- `formatRelativeDate(date, now)` → not planned; add a stage if needed
- Weeks, months, years, "вчора" / "завтра" → outside v1.0.0 (`docs/product.md`)
- Parsing relative text → not planned

## Report

- PR link(s)
- `progress.md` summary
- Draft "What went wrong" for the decision record: Symptom / Cause / Fix
