---
id: P000
title: Short imperative title
status: draft            # draft | proposed | in-pr | merged | measured | rejected | withdrawn | reverted
author: agent (tool, model) or owner
created: YYYY-MM-DD
touches: [path/one.md, path/two.mjs]
protected: false         # true if it touches a path listed under Protected changes in RULES.md
wti: T-000
pr:                      # pull request number or branch, once it exists
---

# P000: Short imperative title

## Problem
What goes wrong today, in which kind of session, how often. One paragraph.

## Evidence
- W-NNNN: one line on what it shows
- file:line, commit, ledger row, failing check, or the owner's correction (when)

Which criterion from RULES.md does this meet: repetition, severity or owner ask?

## Change
The exact diff, small enough to review in five minutes. Prefer a test, a check, a hook or a skill
step over more prose.

```diff
--- a/path/one.md
+++ b/path/one.md
@@
-old line
+new line
```

## Extra care
Protected changes only; delete this section otherwise. Quote the old and the new text, and name
every guard rail it touches (or say "none").

## Guard-rail check
One line each: "not touched", or how it stays intact. A proposal that weakens a project rule (G1) or
a frozen check (G5) is invalid.
- G1:
- G2:
- G3:
- G4:
- G5:
- G6:
- G7:

## How we measure
- Metric(s) from `metrics.md` it should move, the expected direction, and how many sessions to wait.
- How to undo it if it is harmful.

## Outcome
Not measured yet. (`self-improve` fills this in after the wait, with the ledger rows.)
