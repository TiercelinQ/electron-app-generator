// scripts/stop-lint.cjs: Stop-hook guard, lint only when a TS source file has uncommitted changes.
// Git puts a path with a space or an accent between quotes, hence the optional closing quote.
const { execSync } = require("node:child_process");
let changed = true;
try {
  changed = /\.tsx?"?(\s|$)/m.test(
    execSync("git status --porcelain --untracked-files=all", {
      encoding: "utf8",
    }),
  );
} catch {
  /* no git: lint */
}
if (changed) execSync("npm run lint", { stdio: "inherit" });
