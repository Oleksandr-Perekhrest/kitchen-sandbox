# Roadmap: kitchen-sandbox

Brain: claude.ai project «автоматизація процесів»

The brain owns this file: it adds stages, writes their plans in `docs/stages/<stage>/plan.md` and sets a stage to `ready` when its plan is committed. The kitchen changes only the Status cell, through `kitchen-log`.

Statuses: `planned` (no plan yet) · `ready` (plan committed) · `next` · `in progress` · `done` · `dropped`

| Stage        | Goal                                           | Status      |
| ------------ | ---------------------------------------------- | ----------- |
| 01-plural-uk | `pluralUk` and `formatCount`                   | done        |
| 02-duration  | `formatDuration` in hours, minutes and seconds | done        |
| 03-days      | Days in `formatDuration`                       | in progress |
