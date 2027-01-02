// scripts/stop-lint.cjs: Stop-hook guard, lint only when a TS source file has uncommitted changes.
const { execSync } = require("node:child_process");
let changed = true;
try {
  changed = /\.tsx?(\s|$)/m.test(
    execSync("git status --porcelain --untracked-files=all", {
      encoding: "utf8",
    }),
  );
} catch {
  /* no git: lint */
}
if (changed) execSync("npm run lint", { stdio: "inherit" });
