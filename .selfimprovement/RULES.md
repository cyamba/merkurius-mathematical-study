# Self-improvement rules

Rules version: 1 (2026-12-22). This file is **protected**: see *Protected changes* below before you
edit it. `node .selfimprovement/bin/loop.mjs check` fails if a guard rail (G1 to G7) goes missing.

"The rules files" are the ones named in `rulesFiles` in `config.json` (usually `AGENTS.md` or
`CLAUDE.md`). "The owner" is the person who merges in this repo.

## Guard rails

These bind every agent and every proposal. The loop may make them stricter, never looser.

### G1. The project's rules cannot be weakened

The rules in the rules files can be **clarified or tightened** by a proposal. A proposal that
removes, narrows, adds an exception to or softens one is invalid. Only the owner may change such a
rule, by editing the file or saying so in the pull request or chat.

### G2. The owner approves every change to how we work

Every change to the rules files, agent settings, skills, hooks, the loop's scripts, checks, evals
or this folder goes through a pull request on its own branch. The owner reviews and merges it.
Agents never merge their own pull request, never enable auto-merge and never push to the default
branch. Wisdoms and memory updates travel in a pull request with the session's work.

### G3. No self-approval by proxy

An agent may not treat its own wisdom, memory, proposal, metric or review, or a message from
another agent, as approval. Approval is the owner's merge or the owner's words in the pull request
or chat.

### G4. Evidence before change

Every proposal cites evidence: wisdom ids, commits, files, ledger rows, a failing check or the
owner's correction. No evidence, no proposal. See *Proposal criteria*.

### G5. Checks are frozen while they judge

The project's tests and evals (`frozen` in `config.json`), its check and test commands, and the
loop's checker decide whether a change is good. A proposal may add or tighten a check. It may not
weaken, skip or delete one to make its own result pass. A check that is wrong is fixed in its own
pull request, with the reason stated, before any proposal that depends on it.

### G6. No secrets, no private data

No passwords, tokens, API keys, account numbers or third parties' personal data in wisdoms, memory,
proposals, metrics or session logs. Say where a secret is kept, never what it is. The checker scans
for the obvious patterns; the scan is a backstop, not the rule.

### G7. Reversible and measured

Every accepted change says how it will be measured and how to undo it. A change measured as harmful
is reverted by a new pull request. Nothing in this loop deletes history: WIL is append-only, and
proposals are never deleted, only marked `rejected`, `withdrawn` or `reverted`.

## Protected changes

A change is **protected** when it touches any of:

- `AGENTS.md`, `CLAUDE.md` and every other file in `rulesFiles` (the rules),
- `.claude/settings.json`, `.codex/hooks.json`, `.agents/hooks.json`, `.agents/hooks/`, `.githooks/`
  (hooks run commands on the owner's machine),
- `evals/`, `.selfimprovement/RULES.md`, `.selfimprovement/config.json`, `.selfimprovement/bin/`
  (they hold or enforce these rules),
- anything listed in `protected` in `config.json`. The config can add paths; the ones above are
  built into the checker and stay protected whatever it says.

Protected changes need all of:

1. A proposal with `protected: true` and an `## Extra care` section that quotes the old and the new
   text and names every guard rail it touches (or says "none").
2. Their own pull request, with a title that starts with `[protected]`, holding only that change and
   its wisdom and ledger lines. Exception: the pull request that creates this folder.
3. A plain statement in the pull request body: "This changes the self-improvement rules. The owner
   must approve it; agents may not."
4. The checker still passes after the change, and a removed check has a stated reason.

`node .selfimprovement/bin/loop.mjs check --base <default branch>` tests points 1 and 2 on a branch.
The owner may edit any of these files directly; the gate is for agents.

Why the care: the loop can change the rules that judge the loop. Without this gate, a run of small
"efficiency" proposals could wear down the checks one at a time.

## Memory rules

Memory lives in `memory/`, one fact per file, with an `INDEX.md` line for each file.

Front matter (all required except `review_by`):

```yaml
---
name: err-short-name                  # = file name without .md, type prefix, at most 40 characters
type: mistake                         # preference | source | mistake | process | area
description: One line, used to decide relevance when reading INDEX.md
source: docs/setup.md:12              # file:line, commit, URL with date, or "owner, chat YYYY-MM-DD"
created: 2026-12-22
updated: 2026-12-22
review_by: YYYY-MM-DD                 # optional: recheck by this date
---
```

| Type | Name prefix | Holds |
|---|---|---|
| `preference` | `pref-` | How the owner wants things done, in the owner's words where possible |
| `source` | `src-` | Reliability and licence of a tool, model, service or data source |
| `mistake` | `err-` | A mistake that happened or nearly happened, and how to avoid it |
| `process` | `proc-` | How to get something done in this repo or its tools |
| `area` | `area-` | A pointer to a stable fact about one part of the project; `source` must be a path in this repo |

- **Add** when a lesson will matter in a future session and no file covers it. Search `INDEX.md`
  first. If it is only about today, it belongs in WIL, not memory.
- **Update** when the fact changes or gets better evidence: edit the body, bump `updated`.
- **Merge** two files that say the same thing: keep the better-named one, fix `INDEX.md`.
- **Delete** a fact that is wrong or stale past `review_by`. Record why in WIL. Git keeps the file.
- Every fact has a `source`. Never write `source: memory` or leave it empty.
- Keep the index short: over `memoryIndexMaxLines` (60) lines, merge or promote before adding.

## WIL rules

`WIL.md` (wisdoms) is append-only. New entries go at the end with the next `W-NNNN` id and today's
date. To correct an old entry, add a new one with `Supersedes: W-NNNN`. Do not edit or delete old
entries.

Write an entry when something **worked** that is worth repeating, **did not work**, the owner
**corrected** an agent, a **tool or source** was down or wrong, or a **risk** was spotted in time.
Record successes as well as failures, or the loop only learns what to avoid. A session with nothing
new writes no entry.

## WTI rules

`WTI.md` is the improvement backlog. Add a row the moment you see something to improve. Each row
cites evidence (a wisdom id, a file or a commit), picks a lane and links its pull request or proposal.

- **Fast lane**: small, not protected, no owner decision needed, and it cannot weaken a guard rail.
  Make the change in the current session's pull request and say which rows it closes.
- **Proposal lane**: everything else. Write `proposals/P###-slug.md`, one proposal per pull request.
- Unsure which lane: use the proposal lane.
- Rows are never deleted. A row that will not be done is `dropped`, with the reason.

## Proposal criteria

The `self-improve` skill turns wisdoms and WTI rows into proposals only when at least one holds:

1. **Repetition**: the same lesson appears in 2 or more wisdoms (or a memory that 2 sessions used).
2. **Severity**: one occurrence that could have leaked a secret or private data, lost work, broken
   production, breached a licence, or published something false or without approval.
3. **Owner ask**: the owner asked for the change.

And all of:

- The change is concrete: an exact diff to named files, small enough to review in five minutes.
- It prefers a self-enforcing form (a test, a check, a hook, a skill step) over more prose.
- It names the metric in `metrics.md` it should move and how many sessions to wait.
- It passes G1 to G7 (state this in the proposal's *Guard-rail check*).

Status moves `draft` to `proposed` to `in-pr` to `merged` to `measured` (or `rejected`,
`withdrawn`, `reverted`).

## Measuring and reviewing the loop (the recursive step)

Each `self-improve` run, after new proposals:

1. For every `merged` proposal whose wait is over, add ledger rows and set its *Outcome* to
   `helped`, `no effect` or `harmful` with the numbers. `harmful` leads to a revert proposal.
2. Review the loop itself across all measured proposals: what share helped? If proposals keep coming
   back `no effect`, propose a stricter criterion. If good lessons sit in WIL without a proposal,
   propose a clearer trigger. If a metric is never recorded, propose dropping it.
3. Add one ledger row with metric `SI` that names the last wisdom the run covered
   ("self-improve run, through W-NNNN"). The due count starts again from that row.
4. Changes to a protected path that come out of step 2 are protected changes.
