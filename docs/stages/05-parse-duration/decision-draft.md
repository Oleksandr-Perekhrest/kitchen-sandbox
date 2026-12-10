# Decision draft: kitchen-sandbox · 05-parse-duration

## What was done

- Step 1 `parseDuration` — `3822c6d`: `src/parse-duration.ts` (new) implements every Decisions row; `src/duration.ts` exports its four form constants (only the `export` keywords changed); `src/index.ts` re-exports `parseDuration`. Totals are summed as BigInt so the maximum check stays exact; error parts are cut from the original text by token position.
- Step 2 Tests — `43ac0dd`: `src/parse-duration.test.ts` with 43 tests (19 exact results, round trip incl. `Number.MAX_SAFE_INTEGER`, rounding, 22 exact error messages + `RangeError`). All five control checks failed the named tests and were restored. File runs in about 1.5 s; `pnpm test:repeat` passes.

Every sub-step passed review on the first attempt; no retries, escalations or blocked actions.

## What went wrong

| Symptom | Cause | Fix |
| --- | --- | --- |
| Test file uses brace escapes `\u{A0}` / `\u{202F}` instead of the plan's four-hex-digit escapes | Single-backslash four-hex-digit escapes typed by an agent (cook's edits, the chef's dispatch prompt, and this very draft on the first try) turn into literal U+00A0 / U+202F characters | Brace escapes accepted by the reviewer (same code points, no literal bytes in the file). Plans and prompts: ask for the brace form, or point at the plan line instead of retyping it; check with a byte grep |
| 3 permission prompts during the run (`pnpm exec vitest --version; node -e …`, `node --input-type=module -e …`, `grep -c $'…'`) | Ad-hoc probing commands by cook and reviewer outside the allowlist | Consider allowlisting read-only `node --input-type=module -e` probes, or tell agents to probe through tests only |
| Cook reported 41 tests; the file has 43 | Miscount in the report | None needed; the reviewer counted from the file |

## Open items

- Reviewer note: the "too large" check runs after the whole text is read, so a text that is both too large and has a later unreadable part gets the "cannot read" error. Consistent with "first failure left to right" but not pinned by a test.
