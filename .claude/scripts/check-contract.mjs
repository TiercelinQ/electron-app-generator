// Role: compare the file tree of the locked contract (docs/specs/04-architect.md, section "## 1.") with the disk.
// Inputs: <root> (root of the generated Electron app)
// Outputs: stdout = one "[missing] path" or "[undeclared] path" line per finding, then a total; "OK" if none.
//   missing: declared in the contract, absent from disk. undeclared: source file on disk (src/**/*.ts|tsx|css|html)
//   absent from the contract. The section is found by its number, so the translated title does not matter.
// Exit codes: 0 no finding, 1 at least one finding, 2 contract or section 1 table not found, 4 invalid argument.
// IPC channels and libraries (rest of verification.md B.11) stay judged by the model.
// Command replaced: verification.md section B item 11, file part (/electron-p5-development last batch,
//   /electron-add-feature, /electron-refactor-code).
// Example: node .claude/scripts/check-contract.mjs C:\projects\MyApp

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.argv[2];
if (!root || !existsSync(root)) {
  console.error("Usage: check-contract.mjs <root>");
  process.exit(4);
}

const contractPath = join(root, "docs", "specs", "04-architect.md");
if (!existsSync(contractPath)) {
  console.error("Contract not found: docs/specs/04-architect.md");
  process.exit(2);
}

// Section 1 = from the "## 1." heading to the next "## " heading.
const lines = readFileSync(contractPath, "utf8").replace(/^\uFEFF/, "").split(/\r?\n/);
const start = lines.findIndex((l) => /^##\s+1\.\s/.test(l));
if (start === -1) {
  console.error('Section "## 1." not found in docs/specs/04-architect.md');
  process.exit(2);
}
const declared = new Set();
for (let i = start + 1; i < lines.length && !/^##\s/.test(lines[i]); i++) {
  if (!lines[i].trimStart().startsWith("|")) continue;
  const firstCell = lines[i].split("|")[1] ?? "";
  const match = firstCell.match(/`([^`]+)`/);
  if (match) declared.add(match[1].trim().replace(/^\.\//, "").split("\\").join("/"));
}
if (declared.size === 0) {
  console.error('No `path` rows in the table of section "## 1."');
  process.exit(2);
}

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir)) {
    if (e === "node_modules" || e === "out" || e === "dist") continue;
    const p = join(dir, e);
    statSync(p).isDirectory() ? walk(p, out) : out.push(p);
  }
  return out;
}
const rel = (f) => relative(root, f).split("\\").join("/");
const onDisk = walk(join(root, "src")).filter((f) => /\.(ts|tsx|css|html)$/.test(f)).map(rel);

const findings = [];
for (const path of declared) {
  if (!existsSync(join(root, path.replace(/\/$/, "")))) findings.push(`[missing] ${path}: declared in the contract, not on disk`);
}
for (const path of onDisk) {
  if (!declared.has(path)) findings.push(`[undeclared] ${path}: on disk, not in the contract`);
}

if (findings.length === 0) {
  console.log(`OK (${declared.size} declared paths checked)`);
  process.exit(0);
}
for (const f of findings) console.log(f);
console.log(`${findings.length} finding(s)`);
process.exit(1);
