// Session logs in .sessions/ and their generated index.
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { SESSIONS, frontMatter, git, listDir, listValue, readText, today } from "./util.mjs";

const BEGIN = "<!-- sessions:begin index -->";
const END = "<!-- sessions:end index -->";
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Session logs, newest first: [{ file, date, slug, data }]. */
export function sessionLogs(base) {
  const logs = [];
  for (const file of listDir(join(base, SESSIONS))) {
    const m = /^(\d{4}-\d{2}-\d{2})-([a-z0-9-]+)\.md$/.exec(file);
    if (m) logs.push({ file, date: m[1], slug: m[2], data: frontMatter(readText(join(base, SESSIONS, file)) || "").data });
  }
  return logs.sort((a, b) => (a.file < b.file ? 1 : -1));
}

const clean = (v) => String(v || "").replace(/\s*\|\s*/g, " / ").replace(/\s+/g, " ").trim();

function indexLine(log) {
  const names = (v) => listValue(v).join(", ") || "none";
  return `- ${log.date} | [${log.slug}](${log.file}) | areas: ${names(log.data.areas)} | ${clean(log.data.outcome) || "(open)"} | keywords: ${names(log.data.keywords)}`;
}

/** INDEX.md as it should be, or null when the file or its markers are missing. Text outside the markers stays. */
export function renderIndex(base) {
  const text = readText(join(base, SESSIONS, "INDEX.md"));
  if (text === null) return null;
  const a = text.indexOf(BEGIN);
  const b = text.indexOf(END);
  if (a === -1 || b < a) return null;
  const lines = sessionLogs(base).map(indexLine).join("\n");
  return `${text.slice(0, a + BEGIN.length)}\n${lines ? lines + "\n" : ""}${text.slice(b)}`;
}

/** Rewrites the generated block. Returns true when the file changed. */
export function rebuildIndex(base) {
  const next = renderIndex(base);
  if (next === null) throw new Error(`${SESSIONS}/INDEX.md is missing or has no "${BEGIN}" and "${END}" lines; add them where the list should go`);
  const path = join(base, SESSIONS, "INDEX.md");
  if (next === readText(path)) return false;
  writeFileSync(path, next);
  return true;
}

function setField(text, key, value) {
  const end = text.indexOf("\n---", 3);
  if (!text.startsWith("---\n") || end === -1) throw new Error("the session log has no front matter");
  const head = text.slice(0, end);
  const re = new RegExp(`^${key}:.*$`, "m");
  const line = `${key}: ${value}`.trimEnd();
  return (re.test(head) ? head.replace(re, () => line) : `${head}\n${line}`) + text.slice(end);
}

export function newLog(slug, opts, base) {
  if (typeof slug !== "string" || slug.length > 48 || !SLUG.test(slug)) {
    throw new Error(`invalid session slug ${JSON.stringify(slug)} (lowercase words joined by hyphens, at most 48 characters)`);
  }
  const file = `${today()}-${slug}.md`;
  const path = join(base, SESSIONS, file);
  if (existsSync(path)) throw new Error(`session log already exists: ${SESSIONS}/${file}`);
  let text = readText(join(base, SESSIONS, "_template.md"));
  if (text === null) throw new Error(`${SESSIONS}/_template.md is missing: run init first`);
  rebuildIndex(base); // fails here, before anything is written, when the index is not usable
  const branch = (git(["symbolic-ref", "--short", "-q", "HEAD"], base) || "").trim();
  const fields = { date: today(), agent: clean(opts.agent), areas: `[${listValue(opts.areas).join(", ")}]`, branch, pr: "", outcome: "", keywords: "[]" };
  for (const [k, v] of Object.entries(fields)) text = setField(text, k, v);
  text = text.replace(/^# Session: .*$/m, () => `# Session: ${clean(opts.title) || slug}`);
  writeFileSync(path, text, { flag: "wx" });
  rebuildIndex(base);
  return file;
}

export function closeLog(opts, base) {
  const logs = sessionLogs(base);
  let log;
  if (opts.file) {
    log = logs.find((l) => l.file === opts.file);
    if (!log) throw new Error(`no session log named ${opts.file}`);
  } else {
    const open = logs.filter((l) => !l.data.outcome);
    if (!open.length) throw new Error("no open session log; create one with `session new <slug>`, or name a closed one with --file");
    if (open.length > 1) throw new Error(`several logs are open, name one with --file: ${open.map((l) => l.file).join(", ")}`);
    log = open[0];
  }
  if (!clean(opts.outcome) && !log.data.outcome) throw new Error("--outcome is required: one line, what is true now that was not before");
  const path = join(base, SESSIONS, log.file);
  let text = readText(path);
  if (opts.outcome) text = setField(text, "outcome", clean(opts.outcome));
  if (opts.keywords) text = setField(text, "keywords", `[${listValue(opts.keywords).join(", ")}]`);
  if (opts.pr) text = setField(text, "pr", clean(opts.pr));
  writeFileSync(path, text);
  rebuildIndex(base);
  const warnings = [];
  if (!listValue(frontMatter(text).data.keywords).length) warnings.push("keywords are empty");
  const lines = text.split("\n").length;
  if (lines > 90) warnings.push(`the log is ${lines} lines; keep it near 60`);
  if (/^(?:- )?_[A-Z][^_]*_$/m.test(text)) warnings.push("template hints (lines in _italics_) are still in the log");
  return { file: log.file, warnings };
}
