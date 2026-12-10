# Roadmap: kitchen-sandbox

Brain: claude.ai project «Plan»

The brain owns this file: it adds stages, describes them under "Stages" and writes their plans in `docs/stages/<stage>/plan.md`. It delivers them as a package that `/kitchen:init` imports; a stage with a plan becomes `ready`. The kitchen changes only the Status cell, through `kitchen-log`: `in progress` when a run starts, `done` after the human merges the stage PR, `next` on the stage that follows.

Statuses: `planned` (no plan yet) · `ready` (plan committed) · `next` · `in progress` · `done` · `dropped`

| Stage | Goal | Status |
| --- | --- | --- |
| 01-plural-uk | `pluralUk` and `formatCount` | done |
| 02-duration | `formatDuration` in hours, minutes and seconds | done |
| 03-days | Days in `formatDuration` | done |
| 04-relative-time | `formatRelative`: "5 хвилин тому", "через 2 дні" | done |
| 05-parse-duration | `parseDuration`: Ukrainian duration text to seconds | done |
| 06-money | `formatMoney`: hryvnias and kopecks, first L3 run | in progress |
| 07-final | Audit, README checked against the code | planned |

## Stages

### 04-relative-time

Result: `formatRelative(seconds)` renders a signed number of seconds as Ukrainian relative time in one unit, from seconds to days.

Tasks:

- `src/relative.ts` with accusative forms and the unit choice with carry
- tests with exact outputs and an `Intl.RelativeTimeFormat` oracle

Questions: settled, see Answers.

Answers: hand-written through `pluralUk` with accusative forms, `Intl.RelativeTimeFormat("uk", { numeric: "always" })` as the test oracle · signature `formatRelative(seconds)`, negative is past; `formatRelativeDate` out of scope · `Math.round` with carry to the next unit (never "60 хвилин") · seconds to days, no weeks, months or years; one stage, no split · "щойно" for -10 < s < 0, "зараз" for 0 <= s < 10; no "вчора" / "завтра". See `docs/stages/04-relative-time/plan.md`.

Depends on: 01-plural-uk (`pluralUk`, `formatCount`)

### 05-parse-duration

Result: `parseDuration(text)` turns Ukrainian duration text into whole seconds; `parseDuration(formatDuration(s, { largest: 4 }))` returns `Math.round(s)` (the default `largest: 3` drops parts, so it does not round-trip).

Tasks:

- parser for "1 день 2 години 5 секунд" in every nominative form, including grouped numbers ("10 000 днів" with U+0020, U+00A0 or U+202F)
- `RangeError` with exact messages naming the text and the first unreadable part
- round-trip tests against `formatDuration` over a range of values

Questions: settled, see Answers.

Answers: integers only, no fractions · full unit words only, no "год" / "хв" / "с" · case-insensitive, any whitespace between tokens, no "і" / "та" / commas · units strictly from largest to smallest (covers repeats) · form agreement not checked, overflow ("90 хвилин") and zero in any part accepted · accusative "хвилину" / "годину" / "секунду" rejected as unknown units · `RangeError`, message `text must be a Ukrainian duration, cannot read "<part>" in "<text>"` · `parseDuration(text): number` only, no non-throwing variant · totals above `Number.MAX_SAFE_INTEGER` throw · forms imported from `src/duration.ts` (exported there, not from the index) · one stage, no split, L2. See `docs/stages/05-parse-duration/plan.md`.

Depends on: 03-days (`formatDuration` with days, its forms)

### 06-money

Result: `formatMoney(kopecks)` renders a whole number of kopecks as Ukrainian words ("1 234 гривні 50 копійок"), built at L3.

Tasks:

- `src/money.ts` with forms for гривня and копійка, zero parts skipped, the sign handled apart from the forms
- tests with exact outputs, exact error messages and a sweep over a range of values

Questions: settled, see Answers.

Answers: input is integer kopecks, `formatMoney(kopecks: number): string`, anything that is not a safe integer throws `RangeError` · words only through `formatCount`, no short "1 234,50 грн" style (`Intl` already gives it) · a zero part is skipped ("5 гривень", "50 копійок"), `0` is "0 гривень" · negative amounts get one "-" (U+002D) in front, only when `kopecks < 0`; `-0` is "0 гривень" · the sign is separate: forms and numbers come from the absolute value ("-1 гривня 1 копійка" for -101) · other currencies out of scope · L3, one stage, no split. See `docs/stages/06-money/plan.md`.

Depends on: 01-plural-uk (`pluralUk`, `formatCount`)

### 07-final

Result: the library is ready for v1.0.0 without a tag: dependencies audited, no dead code, README describes every public function as it is in the code.

Tasks:

- `pnpm audit` and fixes or recorded exceptions
- dead code and unused exports check
- README: install, check command, every public function with an example
- a `parseDuration` test that pins which error wins when a text is both too large and has a later unreadable part (open item from 05-parse-duration)

Questions:

- Set `package.json` version to `1.0.0` even without a tag?
- README language: English only, or examples with Ukrainian output and English text?

Answers:

Depends on: 04-relative-time, 05-parse-duration, 06-money
