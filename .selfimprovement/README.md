# .selfimprovement: how this project gets better between sessions

Agents and the owner make mistakes, get corrected and find shortcuts. This folder keeps those
lessons (wisdoms) so the next session starts smarter, and turns repeated lessons into reviewed
changes to how we work: the rules file, skills, hooks, scripts, tests and these rules.

It is about **how we work here**, not about the product backlog. The code, the docs and the
decision records are the source of truth; when memory disagrees with them, memory is fixed.

## Layout

```
.selfimprovement/
  README.md     this file: the loop at a glance
  RULES.md      rules and guard rails (protected: extra care to change)
  config.json   this project's commands, thresholds, protected and frozen paths (protected)
  WIL.md        wisdoms: append-only, dated record of what worked and what did not
  WTI.md        what to improve: the backlog (fast lane or proposal)
  memory/       one fact per file, plus INDEX.md
  proposals/    P###-slug.md: concrete, reviewable changes (plus TEMPLATE.md)
  metrics.md    metric definitions and the ledger that shows whether changes helped
  bin/          loop.mjs and the checker (protected). Node 22, no dependencies
.sessions/      one short log per working session, plus a generated INDEX.md
```

## The loop

1. **Session start.** The plugin's hook prints the counts and says when a phase is due. The agent
   reads `memory/INDEX.md` and opens what touches its task.
2. **Work.** Spot something to improve: add a WTI row at once. Small and not protected: fix it in
   the same pull request (fast lane).
3. **Session end.** The `session-lessons` skill writes the session log, wisdoms, WTI rows, memory
   and metric rows, and runs the check.
4. **Improvement phase.** When a threshold in `config.json` is reached, or the owner asks, the
   `self-improve` skill mines all of it and writes proposals. One proposal per pull request. The
   owner merges.
5. **Promote.** A lesson seen twice becomes a test, a check, a hook or a skill step, because those
   enforce themselves or load on demand. Prose that must be re-read every session is the last resort.
6. **Measure.** After the wait named in the proposal, ledger rows say whether it helped, had no
   effect or was harmful. Harmful changes are reverted by a new pull request.
7. **The loop reviews itself**, through the same gate and with extra care (RULES.md, Protected changes).

## Commands

```
node .selfimprovement/bin/loop.mjs due                    what is due
node .selfimprovement/bin/loop.mjs check                  structure and guard rails
node .selfimprovement/bin/loop.mjs check --base origin/main   and judge this branch against main
node .selfimprovement/bin/loop.mjs verify                 check, then the project's own checks and tests
node .selfimprovement/bin/loop.mjs help                   the rest
```
