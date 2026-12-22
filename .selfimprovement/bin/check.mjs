// The checker: structure and guard rails. This file judges the loop, so it is a protected path:
// it may be made stricter by a protected proposal, never looser.
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  CORE_PROTECTED, LOOP, SESSIONS, coveredThrough, frontMatter, git, isDir, ledgerRows, listDir, listValue, loadConfig,
  matchesAny, parseConfig, proposals, protectedPatterns, readText, tableCells, wid, wisdomIds, wtiRows,
} from "./util.mjs";
import { renderIndex, sessionLogs } from "./session.mjs";
import { OUTCOMES, WISDOM_FIELDS } from "./wisdom.mjs";

export const PROTECTED_STATEMENT = "This changes the self-improvement rules. The owner must approve it; agents may not.";
export const PROPOSAL_STATUSES = ["draft", "proposed", "in-pr", "merged", "measured", "rejected", "withdrawn", "reverted"];
export const PROPOSAL_OUTCOMES = ["helped", "no effect", "harmful"];
const GUARD_RAILS = [1, 2, 3, 4, 5, 6, 7];
const REQUIRED = ["README.md", "RULES.md", "WIL.md", "WTI.md", "metrics.md", "memory/INDEX.md", "proposals/TEMPLATE.md"];
const PROPOSAL_SECTIONS = ["Problem", "Evidence", "Change", "Guard-rail check", "How we measure", "Outcome"];
const TEMPLATE_TEXT = ["Short imperative title", "One paragraph.\n", "one line on what it shows", "path/one.md"];
const MEMORY_TYPES = { preference: "pref-", source: "src-", mistake: "err-", process: "proc-", area: "area-" };
const LANES = ["fast", "proposal"];
const WTI_STATUSES = ["open", "in-pr", "done", "dropped"];
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const DASHES = new RegExp("[" + String.fromCharCode(0x2013, 0x2014) + "]");
const TEXT_EXT = /\.(md|mdx|mjs|cjs|js|jsx|ts|tsx|json|toml|py|rb|go|rs|java|kt|swift|c|h|cpp|cs|php|css|html|vue|svelte|yml|yaml|txt|sh|ps1|sql|ini|cfg|conf|properties|env)$|(^|\/)\.env(\.[\w-]+)?$/i;
const SKIP_DIR = /(^|\/)(node_modules|\.git|dist|build|__pycache__|\.venv|vendor|target)\//;
const SKIP_FILE = /(^|\/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|Cargo\.lock|uv\.lock)$/;

const SECRETS = [
  ["private key block", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["GitHub token", /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{30,}\b/],
  ["Anthropic key", /\bsk-ant-[A-Za-z0-9_-]{20,}/],
  ["OpenAI style key", /\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}/],
  ["Stripe key", /\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{16,}\b/],
  ["AWS access key", /\bAKIA[0-9A-Z]{16}\b/],
  ["Slack token", /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}/],
  ["Hugging Face token", /\bhf_[A-Za-z0-9]{30,}\b/],
  ["assigned secret", /\b(?:api[_-]?key|secret|token|passwd|password)\b\s*[:=]\s*["'][A-Za-z0-9+/_=-]{20,}["']/i],
];

const inLoop = (f) => f.startsWith(`${LOOP}/`) || f.startsWith(`${SESSIONS}/`);
const section = (text, heading) => {
  const lines = text.split("\n");
  const a = lines.findIndex((l) => l.trim() === heading);
  if (a === -1) return null;
  const level = /^#+/.exec(heading)[0].length;
  const b = lines.findIndex((l, i) => i > a && new RegExp(`^#{1,${level}} `).test(l));
  return lines.slice(a + 1, b === -1 ? undefined : b).join("\n").trim();
};

function checkConfig(base, config, add, note) {
  const where = `${LOOP}/config.json`;
  if (config.error) return add("config", `${where} does not parse: ${config.error}`);
  const { raw } = config;
  if (raw.version !== 1) add("config", `${where}: version must be 1`);
  for (const k of ["newWisdoms", "openProposals"]) {
    const v = raw.thresholds?.[k];
    if (!Number.isInteger(v) || v < 1 || v > 50) add("config", `${where}: thresholds.${k} must be a whole number from 1 to 50 (a higher one switches the loop off)`);
  }
  for (const [k, v] of [["commands.check", raw.commands?.check], ["commands.test", raw.commands?.test], ["rulesFiles", raw.rulesFiles], ["protected", raw.protected], ["frozen", raw.frozen]]) {
    if (!Array.isArray(v) || v.some((s) => typeof s !== "string" || !s.trim())) add("config", `${where}: ${k} must be a list of strings`);
  }
  if (!config.rulesFiles.length) add("config", `${where}: rulesFiles is empty, so G1 protects nothing; name the file that holds the project's rules`);
  for (const f of config.rulesFiles) if (!existsSync(join(base, f))) note(`${where}: rules file ${f} does not exist yet`);
  if (!config.frozen.length) note(`${where}: frozen is empty; list the project's tests and evals so G5 covers them`);
  if (!config.commands.check.length && !config.commands.test.length) note(`${where}: no check or test command, so \`verify\` runs only this checker`);
}

function checkRules(base, add) {
  const rules = readText(join(base, LOOP, "RULES.md"));
  if (rules === null) return; // reported as a missing file
  for (const n of GUARD_RAILS) {
    const heading = rules.split("\n").find((l) => new RegExp(`^### G${n}\\. \\S`).test(l));
    if (!heading) add("guard rails", `RULES.md has no guard rail heading G${n}`);
    else if ((section(rules, heading.trim()) || "").length < 80) add("guard rails", `RULES.md: guard rail G${n} has a heading but no rule under it`);
  }
  const prot = section(rules, "## Protected changes");
  if (prot === null) add("guard rails", 'RULES.md has no "## Protected changes" section');
  else {
    if (!prot.replace(/\s+/g, " ").includes(PROTECTED_STATEMENT)) add("guard rails", `RULES.md: Protected changes must keep the sentence "${PROTECTED_STATEMENT}"`);
    for (const p of CORE_PROTECTED) if (!prot.includes(`\`${p}\``)) add("guard rails", `RULES.md: Protected changes no longer lists ${p}`);
  }
}

function checkWisdoms(base, add) {
  const wil = readText(join(base, LOOP, "WIL.md"));
  if (wil === null) return;
  wisdomIds(base).forEach((n, i) => {
    if (n !== i + 1) add("wisdoms", `WIL.md: ids must run W-0001, W-0002, ... (found ${wid(n)} at position ${i + 1})`);
  });
  let last = "";
  for (const entry of wil.split(/^(?=## W-\d)/m).slice(1)) {
    const head = entry.split("\n")[0];
    const m = /^## (W-\d{4,}) \| (\d{4}-\d{2}-\d{2}) \| \S/.exec(head);
    if (!m) {
      add("wisdoms", `WIL.md: "${head}" must be \`## W-NNNN | YYYY-MM-DD | Title\``);
      continue;
    }
    if (m[2] < last) add("wisdoms", `WIL.md: dates go backwards at ${m[1]}`);
    last = m[2];
    for (const f of WISDOM_FIELDS) if (!entry.includes(`\n- **${f}:** `)) add("wisdoms", `WIL.md: ${m[1]} has no ${f}${f === "Evidence" ? " (G4)" : ""}`);
    const outcome = /^- \*\*Outcome:\*\* (.*)$/m.exec(entry)?.[1].trim();
    if (outcome && !OUTCOMES.includes(outcome)) add("wisdoms", `WIL.md: ${m[1]} outcome must be one of ${OUTCOMES.join(", ")}`);
  }
}

function checkBacklog(base, add) {
  const seen = new Set();
  const text = readText(join(base, LOOP, "WTI.md")) || "";
  for (const r of wtiRows(text)) {
    const where = `WTI.md:${r.line}: ${r.id}`;
    if (r.cells.length !== 8) add("backlog", `${where} has ${r.cells.length} cells, not 8 (write a pipe inside a cell as \\|)`);
    if (seen.has(r.id)) add("backlog", `${where} is used twice`);
    seen.add(r.id);
    if (!LANES.includes(r.lane)) add("backlog", `${where}: lane must be ${LANES.join(" or ")}`);
    if (!WTI_STATUSES.includes(r.status)) add("backlog", `${where}: status must be one of ${WTI_STATUSES.join(", ")}`);
    if (!r.cells[3]) add("backlog", `${where} has no evidence (G4)`);
  }
}

function checkLedger(base, add) {
  const text = readText(join(base, LOOP, "metrics.md"));
  if (text === null) return;
  if (section(text, "## Ledger") === null) return add("ledger", 'metrics.md has no "## Ledger" section');
  const defined = new Set((section(text, "## Definitions") || "").split("\n").map((l) => tableCells(l)?.[0]).filter(Boolean));
  if (!defined.has("SI")) add("ledger", "metrics.md must define the metric SI (the due count starts from it)");
  const top = Math.max(0, ...wisdomIds(base));
  let through = 0;
  for (const r of ledgerRows(text)) {
    const where = `metrics.md:${r.line}`;
    if (r.cells.length !== 6) add("ledger", `${where} has ${r.cells.length} cells, not 6`);
    if (!DATE.test(r.date)) add("ledger", `${where}: the date must be YYYY-MM-DD`);
    if (!defined.has(r.metric)) add("ledger", `${where}: metric ${r.metric} is not defined`);
    if (r.metric !== "SI") continue;
    const n = coveredThrough(r);
    if (n === null) add("ledger", `${where}: an SI row must say "through W-NNNN" in its scope`);
    else if (n > top) add("ledger", `${where}: covers ${wid(n)}, but the last wisdom is ${wid(top)}`);
    else if (n < through) add("ledger", `${where}: covers less than an earlier SI row`);
    else through = n;
  }
}

function checkMemory(base, config, add) {
  const dir = join(base, LOOP, "memory");
  const index = readText(join(dir, "INDEX.md"));
  if (index === null) return;
  const files = listDir(dir).filter((f) => f.endsWith(".md") && f !== "INDEX.md");
  for (const f of files) {
    const name = f.slice(0, -3);
    const { data, has } = frontMatter(readText(join(dir, f)) || "");
    const where = `memory/${f}`;
    if (!has) add("memory", `${where}: no front matter`);
    if (data.name !== name) add("memory", `${where}: name must equal the file name`);
    if (name.length > 40) add("memory", `${where}: name is over 40 characters`);
    const prefix = MEMORY_TYPES[data.type];
    if (!prefix) add("memory", `${where}: type must be one of ${Object.keys(MEMORY_TYPES).join(", ")}`);
    else if (!name.startsWith(prefix)) add("memory", `${where}: a ${data.type} memory is named ${prefix}...`);
    for (const k of ["description", "source", "created", "updated"]) if (!data[k]) add("memory", `${where}: ${k} is missing`);
    if (/^memory$/i.test(data.source || "")) add("memory", `${where}: source must be a file, commit, URL or who said it`);
    if (data.type === "area" && data.source && !existsSync(join(base, data.source.replace(/:\d+(-\d+)?$/, "")))) add("memory", `${where}: the source of an area memory must be a path in this repo`);
    if (!index.includes(`(${f})`)) add("memory", `memory/INDEX.md does not list ${f}`);
  }
  for (const m of index.matchAll(/^- \[[^\]]+\]\(([^)]+\.md)\)/gm)) if (!files.includes(m[1])) add("memory", `memory/INDEX.md lists ${m[1]}, which does not exist`);
  const lines = index.trimEnd().split("\n").length;
  if (lines > config.memoryIndexMaxLines) add("memory", `memory/INDEX.md is ${lines} lines, over ${config.memoryIndexMaxLines}: merge or promote notes`);
}

function checkProposals(base, config, add) {
  const patterns = protectedPatterns(config);
  const wisdoms = new Set(wisdomIds(base));
  const ids = new Set();
  for (const p of proposals(base)) {
    const where = `proposals/${p.file}`;
    const m = /^(P\d{3,})-[a-z0-9-]+\.md$/.exec(p.file);
    if (!m) {
      add("proposals", `${where}: the name must be P###-slug.md`);
      continue;
    }
    if (ids.has(m[1])) add("proposals", `${where}: ${m[1]} is used twice`);
    ids.add(m[1]);
    const { data, body } = p;
    if (data.id !== m[1]) add("proposals", `${where}: id must be ${m[1]}`);
    for (const k of ["title", "author"]) if (!data[k]) add("proposals", `${where}: ${k} is missing`);
    if (!DATE.test(data.created || "")) add("proposals", `${where}: created must be YYYY-MM-DD`);
    if (!PROPOSAL_STATUSES.includes(data.status)) add("proposals", `${where}: status must be one of ${PROPOSAL_STATUSES.join(", ")}`);
    const touches = listValue(data.touches);
    if (!touches.length || touches.includes("path/one.md")) add("proposals", `${where}: touches must list the files it changes`);
    if (!["true", "false"].includes(data.protected)) add("proposals", `${where}: protected must be true or false`);
    const hits = touches.filter((f) => matchesAny(f, patterns));
    if (hits.length && data.protected !== "true") add("proposals", `${where}: touches a protected path (${hits.join(", ")}) but does not say protected: true`);
    if (data.protected === "true" && !section(body, "## Extra care")) add("proposals", `${where}: a protected proposal needs an "## Extra care" section`);
    for (const s of PROPOSAL_SECTIONS) if (!section(body, `## ${s}`)) add("proposals", `${where}: "## ${s}" is missing or empty${s === "Evidence" ? " (G4)" : ""}`);
    const rails = section(body, "## Guard-rail check") || "";
    const absent = GUARD_RAILS.filter((n) => !new RegExp(`^[^\\w\\n]*G${n}\\b[^\\w\\n]*[A-Za-z]{2}`, "m").test(rails));
    if (rails && absent.length) add("proposals", `${where}: the guard-rail check says nothing about ${absent.map((n) => `G${n}`).join(", ")}`);
    const cited = [...(section(body, "## Evidence") || "").matchAll(/\bW-(\d{4,})\b/g)].map((x) => Number(x[1]));
    for (const n of new Set(cited)) if (!wisdoms.has(n)) add("proposals", `${where}: cites ${wid(n)}, which is not in WIL.md (G4)`);
    if (data.status !== "draft" && TEMPLATE_TEXT.some((x) => `${data.title}\n${body}`.includes(x))) add("proposals", `${where}: still holds text from the template`);
    if (data.status === "measured" && !PROPOSAL_OUTCOMES.some((o) => (section(body, "## Outcome") || "").toLowerCase().includes(o))) {
      add("proposals", `${where}: measured, but its Outcome does not say ${PROPOSAL_OUTCOMES.join(", ")}`);
    }
  }
}

function checkSessions(base, add) {
  const logs = sessionLogs(base);
  for (const l of logs) if (l.data.date !== l.date) add("sessions", `${SESSIONS}/${l.file}: the front matter date does not match the file name`);
  const text = readText(join(base, SESSIONS, "INDEX.md"));
  if (text === null) return add("sessions", `${SESSIONS}/INDEX.md is missing`);
  const fresh = renderIndex(base);
  if (fresh === null) add("sessions", `${SESSIONS}/INDEX.md has no sessions:begin index / sessions:end index lines`);
  else if (fresh !== text) add("sessions", `${SESSIONS}/INDEX.md is stale (run: node ${LOOP}/bin/loop.mjs session index)`);
}

/** Files git tracks or would track; the loop's own folders outside a git repo. */
function repoFiles(base) {
  const out = git(["ls-files", "-z", "--cached", "--others", "--exclude-standard"], base);
  if (out !== null) return [...new Set(out.split("\0").filter(Boolean))];
  const files = [];
  const walk = (dir) => {
    for (const n of listDir(join(base, dir))) isDir(join(base, dir, n)) ? walk(`${dir}/${n}`) : files.push(`${dir}/${n}`);
  };
  walk(LOOP);
  walk(SESSIONS);
  return files;
}

function checkText(base, config, add) {
  for (const f of repoFiles(base)) {
    const own = inLoop(f);
    if (!TEXT_EXT.test(f) || SKIP_FILE.test(f)) continue;
    if (!own && (SKIP_DIR.test(f) || matchesAny(f, config.secretScanIgnore))) continue;
    let text;
    try {
      if (statSync(join(base, f)).size > 2_000_000) continue;
      text = readFileSync(join(base, f), "utf8");
    } catch {
      continue; // deleted in the working tree, or not readable
    }
    text.split("\n").forEach((line, i) => {
      if (own && config.noLongDashes && DASHES.test(line)) add("dashes", `${f}:${i + 1}: em or en dash (or set noLongDashes to false in config.json)`);
      if (line.includes("scan:allow")) return;
      for (const [label, re] of SECRETS) if (re.test(line)) add("secrets", `${f}:${i + 1}: looks like a ${label} (G6: remove it, or mark a harmless line with scan:allow)`);
    });
  }
}

/** Compares the branch with `ref`: history is only appended to, checks stay, protected paths have a protected proposal. */
function checkChange(base, ref, config, add, note) {
  const top = (git(["rev-parse", "--show-prefix"], base) || "").trim();
  const mergeBase = (git(["merge-base", ref, "HEAD"], base) || "").trim();
  if (!mergeBase) return add("change", `cannot compare with ${ref}: no such ref, or no common commit`);
  const old = (f) => git(["show", `${mergeBase}:${top}${f}`], base)?.replace(/\r\n/g, "\n") ?? null;
  if (old(`${LOOP}/RULES.md`) === null) return note(`the loop is new on this branch, so there is nothing at ${ref} to compare with`);

  const changed = new Map();
  const diff = (git(["diff", "--name-status", "--no-renames", "-z", "--relative", mergeBase], base) || "").split("\0");
  for (let i = 0; i + 1 < diff.length; i += 2) changed.set(diff[i + 1], diff[i][0]);
  for (const f of (git(["ls-files", "-z", "--others", "--exclude-standard"], base) || "").split("\0")) if (f) changed.set(f, "A");
  // Judge with the old config as well, so a branch cannot drop a path from the list and edit it in one go.
  const before = parseConfig(old(`${LOOP}/config.json`));

  const entries = (t) => (t || "").slice(Math.max(0, (t || "").search(/^## W-\d/m))).trimEnd();
  const oldWil = old(`${LOOP}/WIL.md`) || "";
  if (/^## W-\d/m.test(oldWil) && !`${entries(readText(join(base, LOOP, "WIL.md")))}\n`.startsWith(`${entries(oldWil)}\n`)) {
    add("change", "WIL.md is append-only: an entry that was already there was edited or removed (G7)");
  }
  const nowWti = new Set(wtiRows(readText(join(base, LOOP, "WTI.md"))).map((r) => r.id));
  for (const r of wtiRows(old(`${LOOP}/WTI.md`))) if (!nowWti.has(r.id)) add("change", `WTI.md: ${r.id} was removed; mark it dropped instead (G7)`);
  const nowRows = new Set(ledgerRows(readText(join(base, LOOP, "metrics.md"))).map((r) => r.text));
  for (const r of ledgerRows(old(`${LOOP}/metrics.md`))) if (!nowRows.has(r.text)) add("change", `metrics.md: the ${r.metric} row of ${r.date} was edited or removed; add a correcting row instead (G7)`);

  const frozen = [...new Set([...before.frozen, ...config.frozen])];
  for (const [f, s] of changed) {
    if (s === "D" && f.startsWith(`${LOOP}/proposals/`)) add("change", `${f} was deleted; proposals are never deleted (G7)`);
    else if (s === "D" && f.startsWith(`${SESSIONS}/`)) add("change", `${f} was deleted; nothing in the loop deletes history (G7)`);
    if (!matchesAny(f, frozen)) continue;
    if (s === "D") add("change", `${f} is a frozen check and was deleted (G5)`);
    else if (s === "M") note(`${f} is a frozen check and was edited: the owner should see that it got stricter, not looser (G5)`);
  }

  const inPr = proposals(base).filter((p) => changed.has(`${LOOP}/proposals/${p.file}`) && ["draft", "proposed", "in-pr"].includes(p.data.status));
  const added = inPr.filter((p) => changed.get(`${LOOP}/proposals/${p.file}`) === "A");
  if (added.length > 1) add("change", `one proposal per pull request, found ${added.map((p) => p.file).join(", ")}`);
  const prot = inPr.filter((p) => p.data.protected === "true");
  const allowed = prot.flatMap((p) => listValue(p.data.touches));
  const patterns = protectedPatterns(before, config);
  const hits = [...changed.keys()].filter((f) => matchesAny(f, patterns));
  for (const f of hits) if (!matchesAny(f, allowed)) add("change", `${f} is protected: it needs a proposal in this branch with protected: true that lists it in touches`);
  if (prot.length) {
    const travel = [...allowed, `${LOOP}/WIL.md`, `${LOOP}/WTI.md`, `${LOOP}/metrics.md`, `${LOOP}/proposals/`, `${SESSIONS}/`];
    for (const f of changed.keys()) if (!matchesAny(f, travel) && !hits.includes(f)) add("change", `${f} does not belong in a protected pull request, which holds only its own change`);
    note(`protected change: the pull request title starts with [protected] and its body says "${PROTECTED_STATEMENT}"`);
    if (hits.some((f) => f.startsWith(`${LOOP}/bin/`))) note("this branch edits the checker itself: run the plugin's own copy of loop.mjs on it as well");
  }
}

/** Returns { problems: [{ area, message }], notes: [string] }. Problems fail the check, notes do not. */
export function runChecks(base, { ref } = {}) {
  const problems = [];
  const notes = [];
  const add = (area, message) => void problems.push({ area, message });
  const note = (message) => void notes.push(message);
  const config = loadConfig(base);
  for (const f of REQUIRED) if (readText(join(base, LOOP, f)) === null) add("structure", `${LOOP}/${f} is missing (init writes missing files and leaves the rest alone)`);
  checkConfig(base, config, add, note);
  checkRules(base, add);
  checkWisdoms(base, add);
  checkBacklog(base, add);
  checkLedger(base, add);
  checkMemory(base, config, add);
  checkProposals(base, config, add);
  checkSessions(base, add);
  checkText(base, config, add);
  if (ref) checkChange(base, ref, config, add, note);
  return { problems, notes };
}
