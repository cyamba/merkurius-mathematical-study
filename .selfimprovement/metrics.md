# Metrics and ledger

How we know whether the way we work is getting better. `session-lessons` adds rows for the session
it closes. `self-improve` reads the ledger to judge each merged proposal (helped, no effect,
harmful) and to judge the loop itself. Add the project's own metrics as M6 and up, in a pull request.

## Definitions

| ID | Metric | Good direction | How to count |
|---|---|---|---|
| M1 | Repeated mistakes per session | down | Mistakes that a wisdom, a memory or a rule already warned about. |
| M2 | Retries per accepted result | down | Attempts at one piece of work before it passed its checks or review, minus one. |
| M3 | Owner corrections | down | Times the owner corrected an agent's work or approach in a session. |
| M4 | Check problems at session end | down | Problems and failed commands printed by `loop.mjs verify` before the session fixed them. |
| M5 | Session closed with lessons | 1 every session | 1 if the session ran `session-lessons`, 0 if not (noticed later). |
| SI | Self-improve run | one row per run | Value = number of wisdoms covered. Scope names the last one: "self-improve run, through W-NNNN". |

## Ledger

Append rows; do not edit old ones (add a correcting row instead). `Value` is a number or `n/a`.

| Date | Metric | Value | Scope | Evidence | Proposal |
|---|---|---|---|---|---|
| 2026-12-22 | M5 | 1 | edition-1-1-four-forms | session log | |
