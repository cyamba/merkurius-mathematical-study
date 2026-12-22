// Shared helpers of the self-improvement loop. Node 22, no dependencies.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

export const LOOP = ".selfimprovement";
export const SESSIONS = ".sessions";
export const DEFAULT_THRESHOLDS = { newWisdoms: 5, openProposals: 3 };

/**
 * Protected in every project, whatever config.json says. The config can add paths, never remove these.
 * A trailing slash means "everything below".
 */
export const CORE_PROTECTED = [
  "AGENTS.md",
  "CLAUDE.md",
  ".claude/settings.json",
  ".codex/hooks.json",
  ".agents/hooks.json",
  ".agents/hooks/",
  ".githooks/",
  "evals/",
  `${LOOP}/RULES.md`,
  `${LOOP}/config.json`,
  `${LOOP}/bin/`,
];

/**
 * The nearest folder at or above `from` that has run init. Stops at the first git root, so a repo
 * inside another one never picks up its parent's loop. Null when there is none.
 */
export function findRoot(from = process.cwd()) {
  let dir = resolve(from);
  for (;;) {
    if (existsSync(join(dir, LOOP, "config.json"))) return dir;
    if (existsSync(join(dir, ".git"))) return null;
    const up = dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

/** Today's local date as YYYY-MM-DD. SELF_IMPROVE_TODAY overrides it (tests). */
export function today() {
  if (process.env.SELF_IMPROVE_TODAY) return process.env.SELF_IMPROVE_TODAY;
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function readText(path) {
  try {
    return readFileSync(path, "utf8").replace(/\r\n/g, "\n");
  } catch {
    return null;
  }
}

export function listDir(dir) {
  try {
    return readdirSync(dir).sort();
  } catch {
    return [];
  }
}

export function isDir(path) {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
}

/** Run git. Returns stdout, or null when git fails or this is not a repo. */
export function git(args, cwd) {
  try {
    return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024 });
  } catch {
    return null;
  }
}

export function flag(args, name) {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return undefined;
  const v = args[i + 1];
  if (v === undefined || v.startsWith("--")) throw new Error(`--${name} needs a value`);
  return v;
}

/** The project's config with defaults. `error` says why it could not be read; the checker reports it. */
export function parseConfig(text) {
  let raw = {};
  let error = null;
  try {
    raw = JSON.parse(text ?? "");
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("not an object");
  } catch (e) {
    raw = {};
    error = String(e.message || e);
  }
  const list = (v) => (Array.isArray(v) ? v.filter((s) => typeof s === "string" && s.trim()) : []);
  const count = (v, d) => (Number.isInteger(v) && v > 0 ? v : d);
  const t = raw.thresholds || {};
  const c = raw.commands || {};
  return {
    raw,
    error,
    defaultBranch: typeof raw.defaultBranch === "string" && raw.defaultBranch ? raw.defaultBranch : "main",
    commands: { check: list(c.check), test: list(c.test) },
    thresholds: {
      newWisdoms: count(t.newWisdoms, DEFAULT_THRESHOLDS.newWisdoms),
      openProposals: count(t.openProposals, DEFAULT_THRESHOLDS.openProposals),
    },
    rulesFiles: list(raw.rulesFiles),
    protected: list(raw.protected),
    frozen: list(raw.frozen),
    memoryIndexMaxLines: count(raw.memoryIndexMaxLines, 60),
    noLongDashes: raw.noLongDashes !== false,
    secretScanIgnore: list(raw.secretScanIgnore),
  };
}

export function loadConfig(base) {
  return parseConfig(readText(join(base, LOOP, "config.json")));
}

export function protectedPatterns(...configs) {
  return [...new Set([...CORE_PROTECTED, ...configs.flatMap((c) => [...c.rulesFiles, ...c.protected])])];
}

/** "dir/" matches everything below it, "*" and "**" are globs, anything else is an exact path. */
export function matchesAny(file, patterns) {
  return patterns.some((p) => {
    const pat = p.replace(/^\.\//, "");
    if (!pat.includes("*")) return pat.endsWith("/") ? file.startsWith(pat) : file === pat || file.startsWith(pat + "/");
    const re = pat
      .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
      .replace(/\*\*\/|\*\*|\*/g, (m) => (m === "**/" ? "(?:.*/)?" : m === "**" ? ".*" : "[^/]*"));
    return new RegExp(`^${re}${pat.endsWith("/") ? ".*" : ""}$`).test(file);
  });
}

/**
 * Minimal front matter reader: single-line `key: value` pairs between two `---` lines.
 * Values may be quoted. Lists are written inline: `[a, b]` or `a, b`.
 */
export function frontMatter(text) {
  const out = { data: {}, body: text || "", has: false };
  if (!text || !text.startsWith("---\n")) return out;
  const end = text.indexOf("\n---", 3);
  if (end === -1) return out;
  out.has = true;
  const nl = text.indexOf("\n", end + 1);
  out.body = nl === -1 ? "" : text.slice(nl + 1);
  for (const line of text.slice(4, end).split("\n")) {
    const m = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
    if (!m) continue;
    let v = m[2].trim();
    const quoted = /^(["'])(.*)\1(?:\s+#.*)?$/.exec(v);
    if (quoted) v = quoted[2];
    else v = v.replace(/(^|\s+)#\s.*$/, "").trim();
    out.data[m[1]] = v;
  }
  return out;
}

export function listValue(v) {
  return String(v || "")
    .replace(/^\[|\]$/g, "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Cells of one Markdown table row, or null when the line is not a row. `\|` stays inside its cell. */
export function tableCells(line) {
  if (!/^\|.*\|\s*$/.test(line)) return null;
  return line.trim().slice(1, -1).split(/(?<!\\)\|/).map((c) => c.trim());
}

/** Wisdom ids in WIL.md, in file order. The format example at the top (W-NNNN) does not count. */
export function wisdomIds(base) {
  const text = readText(join(base, LOOP, "WIL.md")) || "";
  return [...text.matchAll(/^## W-(\d{4,}) /gm)].map((m) => Number(m[1]));
}

export const wid = (n) => `W-${String(n).padStart(4, "0")}`;

/** WTI rows: [{ line, cells, id, lane, status }]. */
export function wtiRows(text) {
  const rows = [];
  (text || "").split("\n").forEach((l, i) => {
    const cells = tableCells(l);
    if (cells && /^T-\d+$/.test(cells[0])) rows.push({ line: i + 1, cells, id: cells[0], lane: cells[4], status: cells[5] });
  });
  return rows;
}

/** Ledger rows of metrics.md: [{ line, text, cells, date, metric, scope }]. */
export function ledgerRows(text) {
  const rows = [];
  let inside = false;
  (text || "").split("\n").forEach((l, i) => {
    if (/^## /.test(l)) inside = l.trim() === "## Ledger";
    const cells = inside ? tableCells(l) : null;
    if (!cells || cells[0] === "Date" || /^:?-+:?$/.test(cells[0])) return;
    rows.push({ line: i + 1, text: l.trim(), cells, date: cells[0], metric: cells[1], scope: cells[3] || "" });
  });
  return rows;
}

/** The last wisdom an SI ledger row covers ("through W-NNNN"), or null when the row does not say. */
export function coveredThrough(row) {
  const m = /through W-(\d{4,})/.exec(row.scope);
  return m ? Number(m[1]) : null;
}

/** Proposals: [{ file, data, body }], TEMPLATE.md excluded. */
export function proposals(base) {
  const dir = join(base, LOOP, "proposals");
  return listDir(dir)
    .filter((f) => f.endsWith(".md") && f !== "TEMPLATE.md" && f !== "README.md")
    .map((file) => ({ file, ...frontMatter(readText(join(dir, file)) || "") }));
}
