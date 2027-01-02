# Verification rules — single source of truth

> Centralized, reusable verification for the whole framework. Referenced by `/electron-p5-development`, `/electron-add-feature`, `/electron-fix-issue`, `/electron-refactor-code`, `/electron-migrate-design`, `/electron-release`, `/electron-load-project`, and `/electron-run-tests`, and by the `electron-executor` agent - never duplicated in those skills.
> Two parts: **executable verification** (run real commands) and **static integrity** (read the code). Run silently; report only on a discrepancy.

---

## A. Executable verification (run the commands)

When the environment allows it (Node + npm available), these commands are **mandatory** and a failure is **blocking** — do not mark work as done while any of them fails. Run them in order:

```
npm install                  # dependencies resolve; postinstall (ensure-electron.cjs) runs
npm run typecheck            # tsc --noEmit on tsconfig.node.json AND tsconfig.web.json — MUST be clean
npm run lint                 # eslint — clean
npm run build                # electron-vite build — succeeds (main + preload + renderer bundles)
npm run dist                 # electron-builder — packaging only (if packaging enabled in Phase 1, or on request)
```

### Quick and full verification

| Level | Commands | When |
| ----- | -------- | ---- |
| Quick | `npm run typecheck` + `npm run lint` | End of every parent task of a plan, from T2 of the creation plan on (`@references/rules/plan.md`). Blocking. |
| Full | `npm install` (+ `npx electron-builder install-app-deps` if better-sqlite3), `npm run typecheck`, `npm run lint`, `npm run build`, `npm test` (if tests), `npm run dist` (if packaging) | End of a plan, and right after a parent task that touches the build config, the dependencies or a build entry (`package.json`, `electron.vite.config.ts`, the splash entry). T1 of the creation plan runs `npm install` only. |

Cadence inside a plan: the static read-through of §B after every sub-task (items 1 to 8 and the matching per-domain checks), the quick verification at the end of every parent task, the full verification as above. Outside a plan (`/electron-run-tests`, release), run the full verification.

Rules:
- A non-zero exit or any reported error is a failure → fix the root cause, do not silence the rule. Re-run until clean.
- **better-sqlite3** (native module): after `npm install`, run `npx electron-builder install-app-deps` so the native binding is recompiled for Electron. Without it, `npm run dev`/`build` fails at runtime on the SQLite require.
- **`ensure-electron.cjs`**: this script is what installs the Electron binary (Electron >= 42 declares no `postinstall` of its own). If `npm install` exits 1 on a missing binary, or `npm run dev`/`build` reports `Error: Electron uninstall`, run `npm run postinstall` — the script re-runs Electron's official installer, then falls back to the local cache. See `@references/rules/config.md`.
- If Node/npm is **not** available in the environment, say so explicitly, fall back to the static checks below (read-through), and tell the user which commands they must run themselves before considering the work verified. Never claim a clean typecheck you could not run.
- Quote the relevant command output as proof when reporting completion.
- **`npm test`** (vitest): run only if tests were enabled in Phase 1 / `test/` exists — exit code 0. Otherwise skip — **do not scaffold a suite**.
- The generated app ships a `.claude/settings.json` (deny guards on secrets/artifacts + a `Stop` hook running `npm run lint`). These enforce the rules automatically in later maintenance sessions but **do not replace** this checklist.

---

## B. Static integrity (read the code)

Points 4, 6, 8, 12, 15, 16 and the logging and IPC checks are first passed through the generator's `scripts/static-checks.mjs`, and the file part of point 11 through `scripts/check-contract.mjs`, when Node is available (`/electron-p5-development`, `/electron-add-feature`, `/electron-fix-issue`; for point 11, `/electron-refactor-code` instead of `/electron-fix-issue`). Their findings are read like any other; the tolerated cases stay judged by reading.

### Every sub-task / every change
1. TypeScript compiles (`tsc --noEmit` mentally, then confirmed by §A when the env is available).
2. Imports: all used, none missing, unidirectional direction respected (`renderer → preload → controllers → models`; `shared` importable by all).
3. MVC responsibilities respected (zero business logic in view/controller, zero UI in model). See `@references/rules/mvc.md` anti-patterns.
4. Zero `// TODO`, zero unjustified empty implementation, zero unjustified `any`.
4b. React Error Boundary present in `App.tsx`; `process.on("uncaughtException")` handler present in `src/main/index.ts`, ending in `app.exit(1)` after the log, the synchronous cleanup and the generic `dialog.showErrorBox` (see `@references/rules/errors.md`).
5. Node 24+ · Electron stable (≥ 42) · zero deprecated API (`remote`).
6. `design-system.md` compliance + the composition validated in `docs/specs/03-surfaces.md`/`04-architect.md` + the retained `layout.md` specs (toasts, modals, and the data-table sort of `layout.md` §8: every data-column `<th>` carries `is-sortable`, the click handler and, on the active column, `aria-sort`, all from `hooks/useSortableTable.ts`; only the actions column is exempt): zero hardcoded visual value in TS/TSX, zero inline `style={}` (sanctioned exception: the signature underline writes `--underline-x`/`--underline-w`, `design-system.md §8`: do not flag it). See `@references/rules/css.md` anti-patterns.
7. `@references/rules/security.md` respected (locked `webPreferences`, minimal preload, validated IPC inputs, strict CSP, no remote resource; any external CLI spawned via `cross-spawn` args array from the main process only).
8. Errors: business errors raised in the model, caught in the controller, returned as `IpcResult<T>`, surfaced as toasts; no `alert()`/`confirm()`/`dialog.showMessageBox`. See `@references/rules/errors.md`.

### End of plan only - cross-file
9. All inter-layer imports resolved; IPC channels consistent end-to-end (`ipc-channels.ts` declaration ↔ handlers ↔ preload ↔ renderer calls).
10. `WindowApi` interface aligned with the preload and the renderer usages.
11. Architectural contract (`docs/specs/04-architect.md`) respected - every file, IPC channel, and library matches the locked contract, or a declared+validated deviation exists. Same for the solution design (`docs/specs/05-solution-design.md`): every signature, payload, error case and toast matches it.
12. Zero hardcoded visual value in TS/TSX, zero inline `style={}`.
13. i18n keys: all used, none missing (if enabled).
14. `docs/specs/` present and consistent with the delivered code.
15. `docs/release/CHANGELOG.md` present, Keep a Changelog-shaped (English), and its top released version equals `package.json` `"version"` **and** `src/shared/config.ts` `APP_VERSION` (all three agree). See `@references/rules/versioning.md`.
16. `.gitignore` present at the project root and correct (`@references/rules/config.md §.gitignore`): ignores `node_modules/`, the anchored build outputs (`/dist/`, `/out/`, `/release/`), `.env`, `tasks/`, `.claude/settings.local.json` + `.claude/agent-memory/`, and `docs/specs/`; **never** ignores `docs/release/CHANGELOG.md`, `.claude/settings.json`, the generated `CLAUDE.md`, `test/`, or `scripts/`. Verify with `git add -A` + `git status`, not only `git check-ignore` (the negation rules mislead it).
17. The plan being executed (`docs/plans/`, `@references/rules/plan.md`) has every box ticked, an empty `Blocked` section and `Status: done`; every delivered file traces to a ticked sub-task.

### Per-domain (conditional — see the matching rule for detail)
- **logging** (`@references/rules/logging.md`): `src/main/logger.ts` present and conforming; `setupLogging()` called first in `src/main/index.ts`; `electron-log` in `dependencies`; no `console.log` in delivered `src/`; every non-re-throwing `catch` calls `log.error(...)`.
- **DB** (`@references/rules/db.md`): `db.ts` single access point; `migrations.ts` called in `src/main/index.ts` before the window; `config.DB_SCHEMA_VERSION` == `max(MIGRATIONS)`; no DB access outside `models/`; SQL parameterized.
- **sf-cli** (`@references/rules/sf-cli.md`): if enabled, all `sf` calls via `src/main/models/sf-cli.ts` using `cross-spawn` with an args array (no `node:child_process` direct, no shell, no renderer/preload spawn), `run()` refusing an argument that contains `"` or a line break (SOQL helpers replace line breaks with spaces); output decoded with `setEncoding("utf8")` on each stream; `sf` resolved by `findOnPath` (never the current directory, quotes around a PATH entry removed) or the `sfPath` preference, child environment with `NoDefaultCurrentDirectoryInExePath` and a PATH without empty or relative entries; `ENOENT` → clear error toast; no token stored/logged; `sf:org:*` channels consistent end-to-end (`ipc-channels.ts` ↔ handlers ↔ preload ↔ `WindowApi` ↔ `OrgView`); Org Manager actions validate input and refresh the list; `cross-spawn` in `dependencies` (bundled by electron-vite).
- **splash** (`@references/rules/splash.md`): if enabled, `splash.html` + `styles/splash.css` + `splash.ts` present; `splash.html` registered as a second `rollupOptions.input` in `electron.vite.config.ts`; `SPLASH_MIN_DURATION_MS` in `config.ts`; splash created and dismissed in `src/main/index.ts` (main window `show: false` until `ready-to-show`); splash window `webPreferences` locked, no preload/IPC; `splash.css` consumes only tokens (no literal, save the commented `backgroundColor` in the main); splash CSP present; icon resolved to `resources/icon.ico` or text-only fallback.
- **tests** (`@references/rules/tests.md`): if enabled, each source module has a matching test (Phase 4 mapping); `npm test` exit 0; dev dependencies present.
- **versioning** (`@references/rules/versioning.md`): `docs/release/CHANGELOG.md` present and English; top released version == `package.json` `"version"` == `config.ts APP_VERSION`; maintenance changes recorded under `[Unreleased]` in the right category; after `/electron-release`, `[Unreleased]` reset empty and the cut block carries the right version + date.

---

## C. Reporting

- All clean → one short confirmation line in the user's language (no full recap of the checklist).
- Any discrepancy → name the file, the failing check (§A command output or §B item number), and the fix applied or proposed.
- Verification that could not be run (no Node/npm) → state it plainly and list the commands the user must run.
