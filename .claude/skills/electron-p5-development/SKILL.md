---
name: electron-p5-development
description: Phase 5 of the Electron app generation cycle. Batch development written directly to disk, executable verification, then the delivery files (README, generated CLAUDE.md, changelog seed, .claude/settings.json, S0 baseline session). Invoke once the Phase 4 contract is validated.
model: claude-sonnet-5-5
effort: medium
---

# /electron-p5-development — Batch development

## Role

Senior Electron/React developer — build the contracted app to a clean, buildable state.

## Goal

Deliver the application in batches, each one typecheck/lint-clean and contract-compliant, ending with install instructions.

## Deliverable

The full project source on disk + `README.md` + verified build.

---

**Phase banner (show first)** — before anything else, output the phase banner as plain Markdown in the user's language, **never inside a code block or fenced block**. Three blocks, each on its own line: (1) H2 heading: Phase 5/5 — Development; (2) progress line: Scoping ✓ · Features ✓ · Surfaces ✓ · Architecture ✓ · ▶ Development; (3) intent in italics: Deliver the app in batches. See `## PIPELINE` in `CLAUDE.md`.

## Entry check

- Project root: the one chosen at the start of the flow (via `/electron-app` or `/electron-p1-scoping`). If it was not set in this flow, ask for it once, as plain text: `Destination folder for the files? (e.g. C:\projects\MyApp)`.
- If any of `docs/specs/01-scoping.md`, `02-featuring.md`, `03-surfaces.md` or `04-architect.md` is missing, stop: name the missing file and the phase that writes it (`/electron-p1-scoping` to `/electron-p4-architect`), point to `/electron-show-state`, and never rebuild a spec from memory.
- The locked options (DB, Salesforce CLI, splash screen, tests, packaging, i18n) come from section `## 5.` of `04-architect.md`. The batch total is the calibration frozen in `02-featuring.md` (`## CALIBRATION` in `CLAUDE.md`).

## Code rules

At start, read and fully apply: `@rules/mvc.md` · `@rules/css.md` · `@rules/errors.md` · `@rules/config.md` · `@rules/security.md` · `@rules/logging.md` · `@rules/db.md` (if DB) · `@rules/sf-cli.md` (if Salesforce CLI) · `@rules/splash.md` (if splash screen enabled in Phase 3) · `@rules/tests.md` (if tests) · `@rules/versioning.md` · `@rules/readme.md` · `@rules/verification.md` (not auto-imported). **Read `design-system.md` and `layout.md`** (no longer auto-imported) only before the batch that produces UI (views, then styles), not at start: `design-system.md` §2, §5, §8, §10, §12 and `layout.md` §5, §6, §8, §12; another section only if that batch needs it. Skip them for batches without UI. Read `docs/specs/04-architect.md` — it is the locked contract this build follows.

Critical reminders:

- ESLint clean · Prettier · TypeScript strict · TSDoc on classes and public API.
- Error handling on all critical operations; global `uncaughtException` handler + React Error Boundary installed; file logging via electron-log (`@rules/logging.md`).
- Zero hardcoded visual value in TS/TSX — everything in `tokens.css` / `styles.css`.
- Every styled element has a `className` matching a CSS rule.
- No library that was not validated in Phase 1.
- Electron security: `@rules/security.md` at 100%.

## Anti-patterns — what NOT to do

- **Do not** deviate from `docs/specs/04-architect.md` silently. Any structural change (merge, split, rename, addition or removal of a file, IPC channel, or library) follows the contract deviation protocol: stop, declare it with its justification, resume only after explicit validation. Each validated deviation goes into the `Deviations` list of the generated `CLAUDE.md`.
- **Do not** weaken Electron security to make something work (`@rules/security.md`) — locked `webPreferences`, validated IPC inputs, strict CSP.
- **Do not** expose raw `ipcRenderer` in the preload, hardcode an IPC channel, or put business logic in a controller/view.
- **Do not** leave a `// TODO`, an empty body, or a placeholder. Each batch is complete and self-contained.
- **Do not** introduce a library or a remote resource not in the contract.
- **Do not** mark the work done while `@rules/verification.md §A` is failing (see Verification below).

## Delivery

- Write to the project root set in the Entry check.
- Create the folders and write the files **directly to disk** — no manual action required.
- Announcement (in the user's language): `Batch N/[total] — [content]`
- Automatic chaining between batches without confirmation.
- After each delivered batch, if the session is running long or the context is heavily loaded, offer `/electron-save-session` before starting the next batch — the automatic chaining above stays the default.
- Batch split: tables in `@rules/mvc.md` (3 batches Small / 4 batches Medium-Large, frozen in Phase 2).

## Verification

Apply `@rules/verification.md` silently, reporting only a discrepancy:

- §B static integrity after every batch; the cross-file checks on the last batch.
- §A executable commands (blocking when the env is available) once the last code batch has delivered `package.json`, then again after the tests batch if any. Not before: the commands need the dependency manifest.

## Last batch — mandatory extra deliverables

- **`src/main/index.ts`** with the strict init order: `setupLogging()` (first — `@rules/logging.md`) → global `process.on("uncaughtException")` handler → `app.whenReady()` → `runMigrations()` (if DB, before any window) → frameless splash window shown (if splash enabled) → main `BrowserWindow` created with `show: false`, `center: true` (centered on the primary display at launch; a saved position from the persisted-position preference, when enabled, takes precedence over centering) and locked `webPreferences` → `registerAllControllers()` → renderer loaded → on `ready-to-show`: dismiss the splash after `SPLASH_MIN_DURATION_MS`, then `mainWindow.show()`. See `@rules/splash.md` and `@rules/security.md`.
- `scripts/ensure-electron.cjs` written at the project root (see `@rules/config.md §Postinstall`).
- **Application icon**: if a `.ico` path is recorded in `01-scoping.md` (or was given in Phase 3 for the splash), copy it to `resources/icon.ico` with a shell copy (`Copy-Item -LiteralPath <path> -Destination resources/icon.ico`), never with `Write` (binary file). If the file is not found, say so and keep the default icon (noted in the README).
- If packaging enabled (Phase 1): commented `electron-builder.yml` + `npm run dist` instructions (see `@rules/config.md`).
- Install and run instructions in the README installation section (`@rules/readme.md`): `npm install`, `npm run dev`, `typecheck`, `lint`, `build`, `dist` (if packaging enabled in Phase 1), plus the `npx electron-builder install-app-deps` note if better-sqlite3.
- **`.gitignore`** written at the project root from the template in `@rules/config.md §.gitignore` (single source; checked by `@rules/verification.md` §B.16).
- **`docs/release/CHANGELOG.md`** written at the project root (create `docs/release/`), seeded per `@rules/versioning.md` — **in English**, Keep a Changelog shape: the preamble, an empty `## [Unreleased]`, and the initial `## [1.0.0] - <YYYY-MM-DD>` block with `### Added` / `- Initial release.`. The `1.0.0` matches the app version in `package.json` / `APP_VERSION`. Later releases are cut with `/electron-release`.
- `README.md` written automatically at the project root, in English (`@rules/readme.md`): objective, stack, tree, IPC channels, conventions, installation.
- **`CLAUDE.md`** written at the generated project root (in the user's language), recording the app's identity for future sessions:

  ```markdown
  # [nom-app]

  ## Origin

  Framework: electron v[framework version]

  ## Business context

  [What the app does — synthesized from docs/specs/02-featuring.md: objective + key features]

  ## Deviations from the framework

  - None

  ## Maintenance

  - Load the project first: `/electron-load-project`
  - Change it: `/electron-add-feature` · `/electron-fix-issue` · `/electron-refactor-code` (each records the change under `[Unreleased]` in `docs/release/CHANGELOG.md`; the version does not move)
  - Verify: `/electron-run-tests`
  - Publish a version: `/electron-release` (turns the accumulated `[Unreleased]` changelog into a dated version and raises the version number)
  ```

  `[nom-app]` = `productName` / app name. `[framework version]` = the `Framework version:` value at the top of the generator's `CLAUDE.md`, not the app's own version (which starts at 1.0.0 in `package.json` / `docs/release/CHANGELOG.md`). Replace the `Deviations` list with every deviation validated via the Phase 4/5 deviation protocol (`- [deviation] — reason: [justification]`); if none, keep `- None`.

- **`.claude/settings.json`** written at the generated project root so the app stays self-enforced in later maintenance sessions. Run `node "${CLAUDE_SKILL_DIR}/../../scripts/write-delivery-files.mjs" <project-root>`, adding `--sf` if the Salesforce CLI integration is on (it adds `"Bash(sf:*)"`, so maintenance sessions can verify flags with `sf <cmd> --help`). Template: `.claude/templates/delivery/settings.delivered.json`, whose `Stop` hook runs `npm run lint`, the fast static check at the end of each turn. Note in the README that the user can tune or remove the hook. If Node cannot run the script, say so, copy the template by hand (shell copy) and add `"Bash(sf:*)"` if needed.

  **Doc-only turns (optional, on request)**: `--stop-guard` also writes `scripts/stop-lint.cjs` and points the hook at `node scripts/stop-lint.cjs`. The guard lints only when `git status --porcelain` lists a `.ts`/`.tsx` path, and always lints when git is unavailable.

  **Deny anchoring (deliberate):** no deny pattern may ever match `docs/release/CHANGELOG.md` (written at delivery and by the maintenance/release skills). A build-output deny whose folder name could collide with it (e.g. `release/`) is **anchored to the project root** — `Write(release/**)`, never the unanchored `Write(**/release/**)`. Keep this anchoring when adding deny patterns.

- **`docs/sessions/SESSION_[app_name]_S0.md`** written at the project root (create `docs/sessions/`) — the **delivery baseline** session, produced automatically here, no user action. Apply the `/electron-save-session` template as-is (that skill stays the single source of the format) with `[N]` **forced to `0`**: `Completed phase: 5 — Development`, `Next phase: — (delivered — maintenance via /electron-load-project)`, every delivered batch checked, locked decisions and open points filled. **Overwrite** it if it already exists (Phase 5 replayed). `S0` is reserved for this baseline; manual `/electron-save-session` saves keep numbering from `1`.
- Confirm `docs/specs/` is present and consistent with the delivered code.

## Splash screen — only if enabled in Phase 3

No dedicated batch. Deliver, per `@rules/splash.md`: `SPLASH_MIN_DURATION_MS` in `src/shared/config.ts` (Batch 1), the splash assets `src/renderer/splash.html` + `src/renderer/src/styles/splash.css` + `src/renderer/src/splash.ts` and the second `rollupOptions.input` entry in `electron.vite.config.ts` (styles/entry batch — last non-test batch), and the splash orchestration in `src/main/index.ts` (main window `show: false` until `ready-to-show`, frameless splash window with locked `webPreferences`, no preload/IPC). The splash icon is the application icon (see **Application icon** in the last batch). It counts toward the size, not a separate batch.

## Seed script — only if DB ≠ none (Phase 1)

If a database was selected, deliver a standalone seed script `scripts/seed.ts` that inserts a coherent demo dataset, plus the `"seed": "tsx scripts/seed.ts"` (or `electron-vite`-run equivalent) script in `package.json`:

- Uses the main-process models (`src/main/models/`) / `getDb()` — never raw SQL outside `models/`.
- Coherent, FK-respecting data (~5-15 rows per entity), realistic values in the user's language, parents before children.
- Idempotent: insert only if the target tables are empty (count check first); re-running must not duplicate rows.
- Run instruction added to the README: `npm run seed`. Never called from `src/main/index.ts`.

**No dedicated batch**: `scripts/seed.ts` ships inside the **last code batch** (the one already carrying `scripts/` + root configs — `@rules/mvc.md` batch tables), before the tests batch when both apply. The announced batch total stays the calibration count (`## CALIBRATION` in `CLAUDE.md`). See `@rules/db.md`.

## Test batch — only if Phase 1 tests = Yes

Add a final dedicated batch: announce `Batch [final]/[total] — test/ + dev dependencies`. Deliver `test/` mirroring `src/` (per `@rules/tests.md`: controller pattern with mocked model/DB via `vi`, renderer smoke via Testing Library, no network/real-DB), `vitest.config.ts`, the dev dependencies (`vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`) and the `"test": "vitest run"` script. Append the `npm test` instruction to the README.

## Final delivery summary

Once the last batch (plus the tests batch if any) is delivered, close Phase 5 with a **delivery summary** in the user's language. **Make every file and the project folder a clickable Markdown link** `[label](path)`, each path pointing to the real on-disk location under the project root (relative to the project root, or absolute if the project root lies outside the current workspace). **Valid link syntax (mandatory)**: a Markdown link destination cannot contain spaces unless wrapped in angle brackets. When the path contains spaces (typical of absolute Windows paths), wrap the destination in `<…>` and use forward slashes, e.g. `[README.md](<E:/Informatique/1-projects/.../my-app/README.md>)`. Without spaces, a plain relative path is fine. List:

- **Project folder** — the project root (clickable).
- **README.md** — how to run, stack, tree, conventions (clickable).
- **Generated `CLAUDE.md`** — the app identity for future sessions (clickable).
- **Documentation — phase specs** — one clickable link each: `docs/specs/01-scoping.md`, `docs/specs/02-featuring.md`, `docs/specs/03-surfaces.md`, `docs/specs/04-architect.md`, plus the delivery baseline `docs/sessions/SESSION_[app_name]_S0.md`.
- **How to run** — the key commands (also in the README):

  ```
  npm install                            # + npx electron-builder install-app-deps if better-sqlite3
  npm run dev
  ```

  (+ `npm run seed` if a DB was selected; `npm test` if tests enabled; `npm run dist` if packaging enabled.)

- **Maintenance & release** — after delivery: `/electron-load-project` first, then `/electron-add-feature` · `/electron-fix-issue` · `/electron-refactor-code` to change it, `/electron-run-tests` to verify, and `/electron-release` to publish a version (it turns the accumulated `[Unreleased]` changelog into a dated version and raises the number). The same reminder is recorded in the generated `CLAUDE.md`.

The summary points to the documents; it does not restate them.

## Post-delivery adjustments

- Before the delivery summary: fix a discrepancy in place (affected file + direct dependencies, complete file rewritten), then the cleanup report (`@rules/mvc.md`) and the offer `Do you want to remember this point? /electron-save-memory`.
- After the delivery summary, Phase 5 is closed: route any change to `/electron-fix-issue` or `/electron-add-feature`, which record it under `[Unreleased]` in `docs/release/CHANGELOG.md` and refresh the README when needed.
