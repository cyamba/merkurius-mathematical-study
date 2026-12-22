# WIL: wisdoms (what we have learned)

Append-only log of **what worked and what did not** in sessions in this repo, by the owner and by
agents. Newest at the bottom. Never edit or delete an entry; correct it with a new entry that says
`Supersedes: W-NNNN`. What we should *change* because of a lesson goes to [WTI.md](WTI.md).
Rules: [RULES.md, WIL rules](RULES.md#wil-rules). Written by the `session-lessons` skill through
`node .selfimprovement/bin/loop.mjs wisdom`; mined by `self-improve`.

Entry format (every field required except `Supersedes` and `Tags`):

```markdown
## W-NNNN | YYYY-MM-DD | Short title of the lesson
- **Author:** owner, or agent (tool, model)
- **Outcome:** worked | did not work | mixed | correction | risk
- **Context:** what we were doing, and in which part of the project
- **Lesson:** what happened and what to do next time, in one to three sentences
- **Evidence:** commit, file:line, pull request, URL (with the date checked), or who said it and when
- **Proposed change:** T-### (WTI row) / P### (proposal) / none
- **Tags:** short words that help to find it again
```

`Outcome`: **worked** = do it again; **did not work** = avoid or fix; **mixed** = part of each;
**correction** = the owner corrected an agent; **risk** = a hazard spotted before it caused harm.

---

## W-0001 | 2026-12-22 | Compare whole bars before single motifs
- **Author:** agent
- **Outcome:** worked
- **Context:** Updating the audit to the corrected score, src/analyze_musicxml.py
- **Lesson:** Edition 1.0 compared chosen motifs and meters and missed that the whole piece is bars 1 to 13 in four forms. Testing every bar against every other bar under each operation, with both hands, found it within minutes. Do this first for Charon and Ganymedes.
- **Evidence:** four_forms in src/analyze_musicxml.py; section 2.2 of the article
- **Proposed change:** T-001
- **Tags:** method, symmetry

## W-0002 | 2026-12-22 | Say which notes were chosen because of a symmetry
- **Author:** agent
- **Outcome:** risk
- **Context:** Reporting exact mirrors in bars 15, 20, 24, 42 and 46
- **Lesson:** The composer chose these notes from options that the mirror form had partly suggested, so counting them as evidence for the mirror would be circular. Report the result for the untouched print next to the edited score.
- **Evidence:** Observation 2.5 in the article; owner's choices of 2026-12-22
- **Proposed change:** none
- **Tags:** evidence, circularity

## W-0003 | 2026-12-22 | Read the original print before calling a note odd
- **Author:** agent
- **Outcome:** worked
- **Context:** The open question about event 19 of bar 19
- **Lesson:** The missing page (bars 11 to 21) existed as a 2006 scan in the owner's archive and settled the question at once: the odd note is printed. Look for the source before writing about a transcription error.
- **Evidence:** score/original/merkurius-m11-21.jpg, bar 19
- **Proposed change:** none
- **Tags:** sources, print
