// Role: write the Phase 5 delivery settings into a generated Electron app, from the templates of
//   .claude/templates/delivery/: <root>/.claude/settings.json, plus <root>/scripts/stop-lint.cjs with --stop-guard.
// Inputs: <root> [--sf] [--stop-guard]
//   --sf          adds "Bash(sf * --help)" to the allow list (Salesforce CLI integration on).
//   --stop-guard  copies stop-lint.cjs and points the Stop hook at it (lint only when a .ts/.tsx file changed).
// Outputs: stdout = one "written <path>" line per file. Existing files are overwritten (Phase 5 replayed).
// Exit codes: 0 files written, 4 invalid argument, missing root or missing template.
// Command replaced: /electron-p5-development, delivery files, ".claude/settings.json" deliverable.
// Example: node .claude/scripts/write-delivery-files.mjs C:\projects\MyApp --sf

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const KNOWN = new Set(["--sf", "--stop-guard"]);
const args = process.argv.slice(2);
const root = args.find((a) => !a.startsWith("--"));
const flags = args.filter((a) => a.startsWith("--"));
const unknown = flags.filter((f) => !KNOWN.has(f));
if (!root || !existsSync(root) || unknown.length > 0 || args.filter((a) => !a.startsWith("--")).length !== 1) {
  if (unknown.length > 0) console.error(`Unknown option: ${unknown.join(" ")}`);
  console.error("Usage: write-delivery-files.mjs <root> [--sf] [--stop-guard]");
  process.exit(4);
}

const templates = join(dirname(fileURLToPath(import.meta.url)), "..", "templates", "delivery");
const settingsTemplate = join(templates, "settings.delivered.json");
const guardTemplate = join(templates, "stop-lint.cjs");
for (const t of [settingsTemplate, guardTemplate]) {
  if (!existsSync(t)) {
    console.error(`Template not found: ${t}`);
    process.exit(4);
  }
}

const settings = JSON.parse(readFileSync(settingsTemplate, "utf8"));
if (flags.includes("--sf")) {
  // Insert after the last Bash(...) entry so the stack tools stay grouped.
  const allow = settings.permissions.allow;
  const lastBash = allow.reduce((idx, entry, i) => (entry.startsWith("Bash(") ? i : idx), -1);
  allow.splice(lastBash + 1, 0, "Bash(sf * --help)");
}

if (flags.includes("--stop-guard")) {
  settings.hooks.Stop[0].hooks[0].command = "node scripts/stop-lint.cjs";
  const guardPath = join(root, "scripts", "stop-lint.cjs");
  mkdirSync(dirname(guardPath), { recursive: true });
  copyFileSync(guardTemplate, guardPath);
  console.log(`written ${guardPath}`);
}

const settingsPath = join(root, ".claude", "settings.json");
mkdirSync(dirname(settingsPath), { recursive: true });
writeFileSync(settingsPath, `${JSON.stringify(settings, null, 2)}\n`, "utf8");
console.log(`written ${settingsPath}`);
