// Counts what is due. Used by `loop.mjs due` and by the plugin's session-start hook.
import { join } from "node:path";
import { LOOP, coveredThrough, ledgerRows, listDir, loadConfig, proposals, readText, wisdomIds, wtiRows } from "./util.mjs";

export function loopStatus(base) {
  const config = loadConfig(base);
  const ids = wisdomIds(base);
  const runs = ledgerRows(readText(join(base, LOOP, "metrics.md"))).filter((r) => r.metric === "SI");
  const through = Math.max(0, ...runs.map((r) => coveredThrough(r) ?? 0));
  const newWisdoms = ids.filter((n) => n > through).length;
  const openProposals = wtiRows(readText(join(base, LOOP, "WTI.md"))).filter((r) => r.lane === "proposal" && r.status === "open").length;
  return {
    wisdoms: ids.length,
    newWisdoms,
    openProposals,
    thresholds: config.thresholds,
    lastRun: runs.length ? runs[runs.length - 1].date : null,
    toMeasure: proposals(base).filter((p) => p.data.status === "merged").length,
    memories: listDir(join(base, LOOP, "memory")).filter((f) => f.endsWith(".md") && f !== "INDEX.md").length,
    due: newWisdoms >= config.thresholds.newWisdoms || openProposals >= config.thresholds.openProposals,
  };
}

/** The notice. Only counts and fixed text: nothing written in the repo is echoed into the session. */
export function noticeText(s) {
  const lines = [
    `Self-improvement loop: ${s.newWisdoms} new wisdom(s) of ${s.thresholds.newWisdoms}, ` +
      `${s.openProposals} open proposal row(s) of ${s.thresholds.openProposals}, ${s.toMeasure} merged proposal(s) to measure.`,
  ];
  if (s.memories) lines.push(`Read ${LOOP}/memory/INDEX.md (${s.memories} note(s)) and open what touches your task.`);
  lines.push("Before you finish a working session, run the `session-lessons` skill.");
  if (s.due) lines.push("A self-improvement phase is DUE. Suggest the `self-improve` skill to the owner at a good moment; do not start it unasked.");
  return lines.join("\n");
}
