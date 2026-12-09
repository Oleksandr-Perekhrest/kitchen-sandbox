# Questions: kitchen-sandbox · 01-plural-uk

The chef appends; the human answers under `Answer:`; the next `/kitchen:run` applies the answer and closes the question.

## Q1 · closed

Gate: step breakdown · Step 1

Question: Approve the breakdown of step 1 as a single sub-step (1.1: `src/plural.ts` + re-export from `src/index.ts`, one commit)?

Evidence: `docs/stages/01-plural-uk/progress.md` (Step 1 breakdown); `src/index.ts` is `export {};`; plan Gates level L1.

Kitchen suggests: approve. The step is small (one function, one type, one re-export) and fits easily into one cook context; splitting the re-export into its own commit adds review overhead for no gain.

Options: approve | change: <what> | stop

Answer: approve

## Q2 · closed

Gate: step breakdown · Step 2

Question: Approve the breakdown of step 2 as a single sub-step (2.1: `src/format.ts` with `formatCount` + re-export from `src/index.ts`, one commit)?

Evidence: `docs/stages/01-plural-uk/progress.md` (Step 2 breakdown); step 1 done in `c0134fa`, reviewer pass; plan Gates level L1.

Kitchen suggests: approve. One small function reusing `pluralUk`; calling `pluralUk` on the original number first covers both "form from the original number" and "same `RangeError`" in one place.

Options: approve | change: <what> | stop

Answer: approve

## Q3 · open

Gate: step breakdown · Step 3

Question: Approve the breakdown of step 3 into two sub-steps (3.1: `src/plural.test.ts` + delete `src/index.test.ts` + control check; 3.2: `src/format.test.ts` + 5 consecutive suite runs)?

Evidence: `docs/stages/01-plural-uk/progress.md` (Step 3 breakdown); step 2 done in `d531384`, reviewer pass; plan Gates level L1.

Kitchen suggests: approve. One test file per commit keeps each cook context small; the control check targets `pluralUk`, so it sits with 3.1, and the 5-run stability check needs the full suite, so it sits with 3.2 as the last sub-step.

Options: approve | change: <what> | stop

Answer:
