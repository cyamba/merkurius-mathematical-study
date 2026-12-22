#!/usr/bin/env node
// The self-improvement loop's command line. Node 22, no dependencies. Works on the repo you stand in.
import { spawnSync } from "node:child_process";
import { runChecks } from "./check.mjs";
import { closeLog, newLog, rebuildIndex } from "./session.mjs";
import { loopStatus, noticeText } from "./status.mjs";
import { findRoot, flag, loadConfig } from "./util.mjs";
import { OUTCOMES, addWisdom } from "./wisdom.mjs";

const USAGE = `usage: node .selfimprovement/bin/loop.mjs <command>
  due [--json]                       what is due: new wisdoms, open proposal rows, proposals to measure
  wisdom --title t --outcome o --context c --lesson l --evidence e
         [--author a] [--change T-001] [--tags "a, b"] [--supersedes W-0003]
                                     outcome: ${OUTCOMES.join(" | ")}
  session new <slug> [--agent a] [--areas "a, b"] [--title t]
  session close --outcome o [--keywords "a, b"] [--pr N] [--file name.md]
  session index                      rewrite the list in .sessions/INDEX.md
  check [--base <ref>] [--json]      structure and guard rails; --base also judges the branch against ref
  verify [--base <ref>]              check, then the project's own check and test commands from config.json`;

function report({ problems, notes }) {
  for (const n of notes) console.log(`note: ${n}`);
  for (const p of problems) console.log(`problem [${p.area}] ${p.message}`);
  console.log(problems.length ? `${problems.length} problem(s).` : "Loop check passed.");
  return problems.length === 0;
}

function main(args) {
  const [cmd, sub] = args;
  if (!cmd || cmd === "help" || cmd === "--help") return void console.log(USAGE);
  const base = findRoot();
  if (!base) throw new Error("this repo has no .selfimprovement/config.json: run the self-improve plugin's init first");
  const f = (name) => flag(args, name);

  if (cmd === "due") {
    const s = loopStatus(base);
    console.log(args.includes("--json") ? JSON.stringify(s, null, 2) : noticeText(s));
  } else if (cmd === "wisdom") {
    const names = ["title", "outcome", "context", "lesson", "evidence", "author", "change", "tags", "supersedes"];
    console.log(`Added ${addWisdom(Object.fromEntries(names.map((n) => [n, f(n)])), base)} to .selfimprovement/WIL.md`);
  } else if (cmd === "session" && sub === "new") {
    console.log(`Created .sessions/${newLog(args[2], { agent: f("agent"), areas: f("areas"), title: f("title") }, base)}`);
  } else if (cmd === "session" && sub === "close") {
    const r = closeLog({ file: f("file"), outcome: f("outcome"), keywords: f("keywords"), pr: f("pr") }, base);
    console.log(`Closed .sessions/${r.file}`);
    for (const w of r.warnings) console.log(`warning: ${w}`);
  } else if (cmd === "session" && sub === "index") {
    console.log(rebuildIndex(base) ? "Updated .sessions/INDEX.md" : ".sessions/INDEX.md is up to date");
  } else if (cmd === "check") {
    const r = runChecks(base, { ref: f("base") });
    if (args.includes("--json")) console.log(JSON.stringify({ ok: !r.problems.length, ...r }, null, 2));
    else report(r);
    if (r.problems.length) process.exitCode = 1;
  } else if (cmd === "verify") {
    let ok = report(runChecks(base, { ref: f("base") }));
    const { commands } = loadConfig(base);
    for (const c of [...commands.check, ...commands.test]) {
      console.log(`\n$ ${c}`);
      const pass = spawnSync(c, { cwd: base, shell: true, stdio: "inherit" }).status === 0;
      console.log(`${pass ? "passed" : "FAILED"}: ${c}`);
      ok = ok && pass;
    }
    if (!ok) process.exitCode = 1;
  } else {
    console.error(USAGE);
    process.exitCode = 2;
  }
}

try {
  main(process.argv.slice(2));
} catch (e) {
  console.error(`loop.mjs: ${e.message}`);
  process.exitCode = 1;
}
