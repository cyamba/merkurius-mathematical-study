// Appends a wisdom to WIL.md in the one allowed format.
import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { LOOP, loadConfig, readText, today, wid, wisdomIds } from "./util.mjs";

export const OUTCOMES = ["worked", "did not work", "mixed", "correction", "risk"];
export const WISDOM_FIELDS = ["Author", "Outcome", "Context", "Lesson", "Evidence", "Proposed change"];
const LONG_DASH = new RegExp(`\\s*[${String.fromCharCode(0x2013, 0x2014)}]\\s*`, "g");

export function addWisdom(w, base) {
  const path = join(base, LOOP, "WIL.md");
  const cur = readText(path);
  if (cur === null) throw new Error(`${LOOP}/WIL.md is missing: run init first`);
  const plain = loadConfig(base).noLongDashes;
  const one = (v) => {
    const s = String(v || "").replace(/\s+/g, " ").trim();
    return plain ? s.replace(LONG_DASH, " - ").trim() : s;
  };
  for (const k of ["title", "outcome", "context", "lesson", "evidence"]) if (!one(w[k])) throw new Error(`missing field: ${k}`);
  if (!OUTCOMES.includes(one(w.outcome))) throw new Error(`outcome must be one of: ${OUTCOMES.join(", ")}`);
  const id = wid(Math.max(0, ...wisdomIds(base)) + 1);
  const lines = [
    `## ${id} | ${today()} | ${one(w.title)}`,
    `- **Author:** ${one(w.author) || "agent"}`,
    `- **Outcome:** ${one(w.outcome)}`,
    `- **Context:** ${one(w.context)}`,
    `- **Lesson:** ${one(w.lesson)}`,
    `- **Evidence:** ${one(w.evidence)}`,
    `- **Proposed change:** ${one(w.change) || "none"}`,
  ];
  if (one(w.supersedes)) lines.push(`- **Supersedes:** ${one(w.supersedes)}`);
  if (one(w.tags)) lines.push(`- **Tags:** ${one(w.tags)}`);
  appendFileSync(path, `${cur.endsWith("\n") ? "" : "\n"}\n${lines.join("\n")}\n`);
  return id;
}
