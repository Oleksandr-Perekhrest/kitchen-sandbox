# Decision draft: kitchen-sandbox · 06-money

## What was done

- `formatMoney(kopecks)` in `src/money.ts`, re-exported from `src/index.ts` (`6c367d4`): words-only "N гривень M копійок" via `formatCount`, zero parts skipped, "0 гривень" for 0/-0, "-" prefix only for negative input, `RangeError` for non-safe-integers.
- `src/money.test.ts` (`f136236`): 21 exact strings, a -20000..20000 read-back sweep in 9 chunks, 5 exact error messages; four control checks fail the named tests.
- First L3 stage: no planned gates; one escalation (plan formatting), no retries.

## What went wrong

| Symptom | Cause | Fix |
| --- | --- | --- |
| `pnpm format:check` failed on `docs/stages/06-money/plan.md` after sub-step 1.1; run stopped (Q1) | The brain package delivered the Decisions table without Prettier alignment; chef and cook may not edit `plan.md` | Human ran `pnpm format:file` on the plan (`f3ea869`, whitespace only). Brain center: format plans with Prettier before packaging |
| One 40001-iteration sweep test ran ~4.6 s and timed out once while the cook iterated | `formatCount` builds a new `Intl.NumberFormat` on every call (~0.11 ms per `formatMoney`) | Sweep split into 9 chunks with one `expect` per chunk. Open: cache the formatter in `src/format.ts` in a later stage; the money test file still takes ~4.6 s in total |
| Sweep regex accepts a missing space between the two parts | The separator is written `(?: )?` | Not fixed (not required by the plan); exact-string tests cover the shape. Candidate for 07-final |
| One permission prompt for the reviewer (`LC_ALL=C grep -c $'\xC2\xA0' …`) | No allow rule for `LC_ALL=C grep` | Candidate allow rule `Bash(LC_ALL=C grep *)`, or tell the reviewer to use plain `grep` |
