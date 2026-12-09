# Progress: kitchen-sandbox · 03-days

Plan: `plan.md` · Branch: `feat/03-days` · Level: L2

Written by the chef. A fresh session must be able to resume from this file alone.

## Step 1: Days in `formatDuration`

Status: in-progress

Breakdown (auto at L2):

- 1.1 Add days unit (86400 s, forms constant next to the other three), extend `largest` range to 1..4 (default 3, `5` throws `RangeError`), replace the `36000000` → `"10 000 годин"` test with `formatDuration(864000000)` → `` `${new Intl.NumberFormat("uk-UA").format(10000)} днів` `` · files: `src/duration.ts`, `src/duration.test.ts` · check: plan Checks — pending

Notes: single sub-step because the code change and the one mandated test replacement must land together for checks to pass.

## Step 2: Tests for days

Status: pending
