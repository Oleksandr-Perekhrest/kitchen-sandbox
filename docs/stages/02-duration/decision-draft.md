# Decision draft: kitchen-sandbox · 02-duration

Run `02-duration-20261209-141550` · plugin 0.3.1 · level L2 · branch `feat/02-duration`

## What was done

- Step 1 `formatDuration`: `src/duration.ts` with `HOURS_FORMS`, `MINUTES_FORMS`, `SECONDS_FORMS` constants. It rounds with `Math.round`, splits into hours, minutes and seconds, drops zero parts, keeps at most `largest` non-zero parts (default 3) and throws `RangeError` for bad input. Each part goes through `formatCount`. Re-exported from `src/index.ts`. Commit `9125a78`, reviewer pass on attempt 1.
- Step 2 tests: `src/duration.test.ts` covers all exact outputs, the `largest` cases, grouping via `Intl.NumberFormat("uk-UA")` and `RangeError` cases, plus `3601` with the default `largest` and `0.4` → "0 секунд". Control checks: `Math.floor` fails the 59.6 test (1 failure); keeping zero parts fails the 3600 test (10 failures); both were restored with `git restore`. `pnpm test:repeat` passes 5 of 5 runs with 310/310 tests. Commit `4ce0d15`, reviewer pass on attempt 1.

## What went wrong

| Symptom | Cause | Fix |
| --- | --- | --- |
| Commit trailers say `Claude Sonnet 5.5` while the session attribution is `Claude Opus 5.5` | The cook runs on its own model and writes its own trailer | Cosmetic. Decide whether cook commits should carry the cook model or the session attribution |
| Cook did not read `docs/stages/01-plural-uk/decision-draft.md` from the plan's Context | Cook judged the Decisions rows sufficient | No effect this time. Consider making Context reads mandatory in the cook prompt |
| 2 `pnpm test` failures in the log (14:18:04, 14:18:08) | The intended control checks (Math.floor, zero parts kept) | None needed; failures were expected and the source was restored |

No retries, no escalations, no hook blocks, no alerts.
