# WTI: what to improve

The backlog of improvements to how we work here (rules, skills, hooks, scripts, checks, this
folder). Product bugs and features go in the project's own tracker, not here. Add a row **as soon as
you see something that could be better**. [WIL.md](WIL.md) says what happened; this file says what
we will change because of it. Rules: [RULES.md, WTI rules](RULES.md#wti-rules).

**Two lanes**

- **fast**: small, not protected, obviously right (a missing step in a skill, a clearer example).
  Do it in the current session's pull request.
- **proposal**: anything bigger, anything protected, or anything that needs the owner's decision.
  Write `proposals/P###-slug.md` and give it its own pull request.

**Status**: `open`, then `in-pr`, then `done`; or `dropped` (say why in *Notes*). Rows are never
deleted. Ids are `T-001`, `T-002` and so on. Write a pipe inside a cell as `\|`.

| ID | Added | Improvement | Evidence | Lane | Status | Link | Notes |
|---|---|---|---|---|---|---|---|
| T-001 | 2026-12-22 | A reusable script that tests every pair of bars under T, I, R and hand exchange, so that the next piece starts there | W-0001 | proposal | open | | Useful for Charon and Ganymedes |
