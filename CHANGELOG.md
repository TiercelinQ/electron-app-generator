# Changelog

All notable changes to this generator are documented in this file.
The format is based on Keep a Changelog, and this project adheres to Semantic Versioning.
(This is the changelog of the **generator** itself, distinct from the `docs/release/CHANGELOG.md` of each generated app.)

## [3.4.4] - 2027-01-02
### Added
- `electron-p5-development`, `electron-add-feature` and `electron-refactor-code` call `check-contract.mjs`, with a manual fallback; until now no skill ran it.
- `references/rules/plan.md` § 5 and `tests.md`: the tests of the application core (T2) and of the Salesforce CLI option are planned in their own task.

### Changed
- Skills and agents run on `claude-opus-5-6` and `claude-sonnet-5-6`. Each Sonnet skill gets a "Questions and replies" section (ask only what the skill calls for, choose a sensible option for the rest and say so; short confirmations are a default, not a limit), and `electron-load-project`, `electron-generate-readme` and the two agents may write full sentences where one line is not enough.

### Fixed
- `sf` runner (`references/rules/sf-cli.md`): a value that contains a line break or a null character is refused, and the SOQL helpers replace line breaks with spaces. `cmd.exe` stopped at the line break and the rest of the command, `--json` included, was lost.
- `sf` runner: each output stream is decoded as one UTF-8 stream: an accented character cut between two chunks of a long answer is no longer damaged. `sf` is found in a PATH entry written between quotes.
- Delivered `Stop` hook guard (`stop-lint.cjs`): the check runs when the only change is a new folder, or a file whose path has a space or an accent.
- `bump-release.mjs` lists (and writes) a file only when its version line really changed, and names the files where no version line was found.
- `references/rules/plan.md` § 2 points to section 8 (stop conditions) instead of section 6. `GUIDE.md`: the model table matches the skills.
- `electron-run-tests`: the suite is described as delivered by the tests sub-task of each task, not only of the feature tasks.

### Security
- `sf` runner: on Windows, `sf` is resolved to an absolute path found in PATH only, and the child process gets `NoDefaultCurrentDirectoryInExePath=1` and a PATH without empty or relative entries. A `sf.cmd` or `node.cmd` planted in the current directory is no longer run.

## [3.4.3] - 2026-12-28
### Changed
- Delivered `.claude/settings.json` (`settings.delivered.json`): `Bash(npm:*)`, `Bash(npx:*)` and `Bash(node:*)` are replaced by the checks the maintenance skills run: `npm run lint`, `npm run typecheck`, `npm run build` and `npm test`. In a delivered app, `npm install`, `npm run dev`, `npm run dist`, `npm run seed` and every direct `npx` or `node` command now ask for confirmation.

## [3.4.2] - 2026-12-28
### Security
- Delivered `.claude/settings.json` (`write-delivery-files.mjs`, `electron-p5-development`): `--sf` adds `Bash(sf * --help)` instead of `Bash(sf:*)`, the rule python ships since its 3.4.1. In a delivered app, reading the help of an `sf` command stays allowed and every other `sf` command run through the Bash tool now asks for confirmation.

## [3.4.1] - 2026-12-08
### Fixed
- `README.md`: the "Documentation" section lists the `plan.md` rule (plans in `docs/plans/`), as the python README does.

## [3.4.0] - 2026-12-07
### Added
- `electron-add-feature`, `electron-fix-issue` and `electron-refactor-code` call the `electron-design-reviewer` agent once, after writing the plan and before its validation (the reduced skeleton of a small fix is not reviewed). A correction that changes the contract or the design goes back to the diff validation or the deviation protocol.
- `README.md` and `GUIDE.md` list `.claude/agents/` (executor and reviewer) and every script of `.claude/scripts/`.

### Changed
- `electron-design-reviewer`: reviews creation and maintenance plans. For a maintenance plan it reads `04-architect.md` § 1, the § 1 and `F<n>` entry of `05-solution-design.md` cited by the plan, and the outline (`outline.mjs`) of the existing code the plan calls, to check that it exists with the expected signature.

## [3.3.0] - 2026-12-07
### Added
- `.claude/agents/electron-design-reviewer.md`: read-only Sonnet agent that `electron-p4-architect` calls once, after writing the creation plan and before validation 2/2. It reviews `05-solution-design.md` and the plan for signatures the tooling would refuse and for anything the executor would have to guess; a correction that changes `04` or `05` goes back to validation 1/2.
- `references/rules/plan.md` § 4: "Signature check" bullet (no `any`; no strict-mode reserved word as a name; every constructor or props type written out, application core of T2 included; every public signature typed). Cited by `electron-p4-architect` for the signatures of the solution design.
- `.claude/scripts/read-section.mjs`: prints only the requested Markdown sections of a file (plan task, design entry, rule section, standards entry), several per call, and ignores `#` lines inside code blocks. Byte-identical to the python copy.
- `.claude/scripts/outline.mjs`: prints the public outline of TypeScript modules (exports, classes, signatures, props and other types, IPC channels, first TSDoc line), without bodies. It loads `typescript` from the project's `node_modules` and exits 4 when it is absent.

### Changed
- `electron-executor`: reads the plan task, the design entries and the cited sections through `read-section.mjs`, and code it uses without modifying it through `outline.mjs`, instead of whole files (fallback: `Read` when a script cannot run). A file to modify is opened with the `Read` tool before any `Edit`. Carried over from measurements on a python app; not measured on an electron app.

## [3.2.0] - 2026-12-06
### Added
- `hooks/useSortableTable.ts` in the contract tree of `references/rules/mvc.md`: the single sort implementation of every data table (`layout.md` §8). `electron-p4-architect` records the sort type of each column and cites `layout.md` §8 in `Apply`; `verification.md` §B.6 checks it.

### Changed
- Rules moved from `.claude/rules/` to `.claude/references/rules/`: Claude Code loads `.claude/rules/` at session start, so the rules are now read on demand as `CLAUDE.md` states. Every reference is rewritten `@references/rules/<file>.md`; the `electron-executor` agent reads a rule cited by its former path in an older plan from the new folder.
- `electron-run-tests` (`run-verification.mjs`), `electron-release` (`bump-release.mjs`, read-only then apply), `electron-p5-development`, `electron-add-feature` and `electron-fix-issue` (`static-checks.mjs` before the §B read-through; `search-sf-catalog.mjs` in `electron-add-feature`) call the `.claude/scripts/`, with the manual procedure as fallback when Node is absent or a script exits 4. `verification.md` §B names the points `static-checks.mjs` covers. Tried on fixtures, not on a generated app.

### Fixed
- Global `uncaughtException` handler (`references/rules/errors.md`, `mvc.md`, `verification.md` §B.4b): log, synchronous cleanup, generic `dialog.showErrorBox`, then `app.exit(1)`, without relaunch.
- `static-checks.mjs` point 15 reports versions that cannot be read, as in the other generators.

### Security
- `sf` runner (`references/rules/sf-cli.md`): `run()` refuses any argument that contains `"`. On Windows `cross-spawn` runs the `sf.cmd` shim through `cmd.exe` and doubles the escaping only for a shim under `node_modules/.bin`: through the global npm shim, an argument with an odd number of `"` followed by `&`, `|`, `<` or `>` ran a command (checked on cross-spawn 7.0.6). The statements that cross-spawn never uses a shell are corrected in `sf-cli.md`, `security.md` and `verification.md`.

## [3.1.0] - 2026-12-06
### Added
- `.claude/standards/`: catalog of official standards, `INDEX.md` plus `electron-security.md` (SEC-01 to SEC-17, security checklist, process model, IPC), `typescript.md` (TS-01 to TS-11), `react.md` (RCT-01 to RCT-15) and `node.md` (NODE-01 to NODE-08). Each entry quotes its official source page and a check date; the rules win, and an entry already covered by a rule points to it.
- Plan sub-tasks may cite a standards entry in `Apply` (`rules/plan.md` § 4); `electron-p4-architect` reads `standards/INDEX.md` and cites the relevant entries; the `electron-executor` agent reads only the cited entry.

### Fixed
- `GUIDE.md`: the model column of the commands table now matches the `model:` field of each skill (p1, p2, fix-issue, refactor-code on Opus; release, run-tests on Haiku).

## [3.0.0] - 2026-12-06
### Added
- `.claude/rules/plan.md`: single source of every plan of a generated app. Plans live in `docs/plans/` as `NNN-<type>-<slug>.md` (`create`, `feature`, `fix`, `refactor`; `000` reserved for the creation plan), each sub-task a self-sufficient work order (files, what to implement, rule sections to apply, done-when checks), with ticking, stop conditions and resume.
- `.claude/agents/electron-executor.md`: Sonnet sub-agent that executes one parent task of a validated plan to the letter, ticks each sub-task, runs the quick verification and reports; it never guesses a missing decision, it stops.
- `electron-p4-architect` writes `docs/specs/05-solution-design.md` (app-wide design + one design entry per feature: components, signatures, IPC payloads and validation, error cases and toasts, data flow, acceptance criteria, tests), locked with the contract, then derives the creation plan `docs/plans/000-create-<app-slug>.md`. Two blocking validations: contract + solution design, then plan.
- `check-contract.mjs` reports a missing `05-solution-design.md` or a missing section 1, section 2 or feature entry.
- `verification.md` §A classifies the commands as quick (typecheck + lint) or full, with their cadence inside a plan; §B checks the solution design and the plan at the end of the plan.

### Changed
- **BREAKING:** batches and calibration are removed (`## CALIBRATION`, the batch tables of `rules/mvc.md`, the tests batch, `Batch N/[total]`). The creation plan runs T1 foundations (`package.json`, tsconfig, ESLint, `ensure-electron.cjs`, `npm install`), T2 application core, option tasks, then one task per feature end to end with its tests sub-task.
- `electron-p5-development` runs the creation plan through the executor (one call per parent task, no pause, stop only on a blocking condition), then writes the delivery files. The detail it carried moved to the rules: `src/main/index.ts` init order to `rules/mvc.md` § Main entry init order, foundations and options to `rules/plan.md` § 5.
- `electron-add-feature` moves to Opus and designs only: contract diff, design entry in `05`, feature plan, then the executor writes the code. `electron-fix-issue` and `electron-refactor-code` write a fix or refactor plan and delegate the code to the executor.
- S0 is living: created at the start of Phase 5, rewritten at each new element and each stop, frozen at delivery; Phase 5 resumes from it instead of overwriting it. `electron-save-session` template rewritten (active plan and progress, plans list, validated deviations, no calibration); `electron-show-state`, `electron-load-project` and `electron-app` read `docs/plans/`.
- `electron-p1-scoping` and `electron-p2-featuring` no longer announce a calibration.

## [2.4.0] - 2026-12-05
### Added
- `.claude/scripts/write-delivery-files.mjs` and `.claude/templates/delivery/` (`settings.delivered.json`, `stop-lint.cjs`): Phase 5 writes the delivered `.claude/settings.json` from the template (`--sf` adds `Bash(sf:*)`, `--stop-guard` ships the optional lint guard) instead of copying a JSON block from the skill. Tested on fixtures only.
- `electron-p5-development` starts with an entry check: project root, specs `01` to `04` present, locked options read from section 5 of the contract.

### Changed
- `electron-p5-development` runs `verification.md` §B after every batch and §A once the dependency manifest (`package.json`) is delivered (last code batch), then after the tests batch.
- Binding references read by section: `design-system.md` §2, §5, §8, §10, §12 and `layout.md` §5, §6, §8, §12.
- The generated `CLAUDE.md` records `Framework: electron v[framework version]`, read from the header of the generator `CLAUDE.md`: the skill no longer changes at each version.
- The contract deviation protocol is stated in the skill; each validated deviation goes to the generated `CLAUDE.md`.
- After the delivery summary, changes go through `/electron-fix-issue` or `/electron-add-feature`, which keep the changelog and the README up to date.
- The skill no longer copies the `.gitignore` patterns or the install commands: it points to the `rules/config.md` template.
- The description lists the delivery files.

### Fixed
- The application icon chosen in Phase 1 was never copied to `resources/icon.ico`. It is now copied with a shell command, never with `Write` (binary file).
- The framework version of the generated `CLAUDE.md` read 2.3.0 in the template and "currently 2.2.0" in the next sentence.

## [2.3.0] - 2026-12-05
### Added
- `.claude/scripts/check-contract.mjs`: compares the file tree of `docs/specs/04-architect.md` (section 1) with the disk and reports missing and undeclared files (`verification.md` B.11, file part). Tested on fixtures only; no command calls it yet (`ELEC-007`).
- `electron-p4-architect` writes `04-architect.md` with fixed numbered sections (file tree, IPC channels, tokens, test mapping, locked options); the numbers are the anchors read by the script.

### Changed
- `electron-p4-architect` reads only the needed sections of the binding references: `design-system.md` §2 to §4 and §13, `layout.md` §1 and §12 (about 95 KB down to 39 KB).
- The contract tree is a `| Path | Role |` table instead of a box-drawing tree.
- The token table examples use `<light>` / `<dark>` placeholders filled from the palette recorded in `01-scoping.md`, instead of the default palette hex values.
- The contract is validated with `AskUserQuestion` (`Validate` / `Adjust`), with an adjustment loop.

### Fixed
- `electron-p4-architect` did not handle a missing `01` to `03` spec or an existing `04-architect.md`.

## [2.2.0] - 2026-11-29
### Added
- `electron-p2-featuring` checks the v1.0 features against the Phase 1 choices: a library outside the stack or the Salesforce integration can be validated there and is recorded in `01-scoping.md`.
- `electron-p3-surfaces` asks which navigation goes with a menu bar or a master-detail, and validates a component library missing from `01-scoping.md`.

### Changed
- `electron-p2-featuring` merges prioritization and v1.0 perimeter into one confirmation, and asks every validation with `AskUserQuestion`.
- The requirements sheet template is delimited, carries the technical identifier and reads the runtime from the `## STACK` table.
- `electron-p3-surfaces` offers `Both` for the secondary panel, separates form location from action placement, puts the layout defaults first, lists the detail answers and shortcuts in the synthesis, and asks its validation with `AskUserQuestion`.
- The splash icon is a `.ico` file only (`electron-p3-surfaces`, `rules/splash.md`).

### Fixed
- `electron-p2-featuring` did not handle a missing `01-scoping.md` or an existing `02-featuring.md`.
- The application identifier was only cleared of spaces; accents and punctuation could reach file names.
- `electron-p3-surfaces` did not read `01-scoping.md`, went past the `AskUserQuestion` limits, could skip the modal questions and overwrote `03-surfaces.md` without asking.

## [2.1.0] - 2026-11-28
### Added
- `.claude/scripts/derive-palette.mjs`: derives the accent stops, tinted neutrals and semantic colors from one accent and runs the WCAG AA check. Called by `electron-p1-scoping` and `electron-migrate-design`. Tested against the reference tables of `design-system.md`, not on a generated project.
- `electron-p1-scoping` gains an explicit validation step before chaining to Phase 2, and handles an invalid hex, a missing parent folder, an existing `01-scoping.md` and out-of-stack libraries.

### Changed
- `electron-p1-scoping` reads the palette options from the catalog of `design-system.md` section 2 instead of listing the names.
- `rules/css.md` points to `design-system.md` section 2 instead of restating the derivation.

### Fixed
- Derived palettes could fall under the `design-system.md` section 12 thresholds without being reported (dark selection surface, secondary text and control edge on green hues, override mixes). Section 2 now states an AA floor for the derived tokens, and the contrast check covers the section 12 pairs. The default palette is unchanged.

## [2.0.0] - 2026-11-22
### Added
- `.claude/scripts/` with four dependency-free Node scripts: `bump-release.mjs` (`/electron-release` steps 1 to 4), `run-verification.mjs` (`/electron-run-tests`), `static-checks.mjs` (`verification.md` section B by pattern search) and `search-sf-catalog.mjs` (lookup in `sf-cli-reference/`). Tested on fixtures only, not on a generated project. The commands that could call them are unchanged.

### Changed
- **Major version.** Every skill now carries an `effort` field and a rebalanced `model` (`opus` for `p1-scoping`, `p2-featuring`, `p4-architect`, `fix-issue` and `refactor-code`, `haiku` for `release` and `run-tests`), which changes the cost profile of every command. Values come from the 2026-11-22 cost and quality audit and the Claude Code skill frontmatter documentation.
- `electron-show-state` names its sources (the latest `docs/sessions/SESSION_*_S*.md`, then `docs/release/CHANGELOG.md`) instead of risking an invented state.
- `electron-p5-development` loads `@rules/readme.md` and writes the delivered `README.md` in English; it reads `design-system.md` and `layout.md` only before the batch that produces UI, and `electron-refactor-code` only when a `renderer/` file is touched.
- `electron-save-memory` asks the memory category with `AskUserQuestion` instead of a typed A-D choice.
- `electron-app` maintenance menu routes `/electron-migrate-design` and `/electron-generate-readme`.
- `rules/verification.md` lists the skills that load it (all 8 of them, not 4).
- `electron-generate-readme` template gains a `## Database schema` section and the `npm run lint` line; `electron-save-session` describes the palette as accent plus overrides; `GUIDE.md` Phase 1 wording matches the skill (free-text objective, then two grouped calls).

## [1.6.0] - 2026-10-26
### Added
- Accessibility behaviors in `design-system.md` and `layout.md`: focus floor `:where(:focus-visible)`, `@media (forced-colors: active)` block, one universal `prefers-reduced-motion` rule, overlay behavior (dialog semantics, focus trap, `inert`, scroll lock, focus return), keyboard contracts for the data table, the tree and the menu bar, toast roles (`alert` / `status`), new size tokens and the runtime `--shell-*` offsets.
- `electron-p1-scoping` announces the AA darkening of the accent and derives `--bg-panel` and `--danger-fill`; the contrast check runs on the darkened values.

### Changed
- Design system v2.1 and layout v4.2 replace v2.0 and v4.1: four-level surface ladder (canvas, chrome, panel, floating) with recomputed neutrals; `--primary-600` darkened until white text, text on `--bg` and text on `--primary-50` reach 4.5:1 (default Steel Blue `#4682B4` becomes `#3D729E`); control edge and neutral hover on `--border-strong`; 2px `--primary` selection bar (no color-only state); tabs as a `<nav>` of buttons with `aria-current="page"`; font sizes in `rem`.
- `rules/css.md`, `rules/splash.md`, `rules/versioning.md` aligned (reduced-motion and `forced-colors` blocks, focus floor, shell offsets, `backgroundColor` literals `#111519` / `#FFFFFF`).
- `electron-p4-architect` token table and `electron-migrate-design` (target v2.1) updated; `electron-load-project` recognizes v2.1, v2.0 and v1.x.
- An app generated on v2.0 is maintained in its own v2.0 conventions: no v2.0 to v2.1 migration path is provided.

## [1.5.0] - 2026-08-01
### Added
- Phase 5 offers `/electron-save-session` between batches when the session is running long or the context is heavily loaded (safety net before saturation; automatic chaining stays the default).
- Phase 2 Step 1 constrains the application name: space-free candidates (PascalCase or kebab-case), a free-typed name is normalized into the technical identifier; the display name (window title, README) may keep spaces and both are recorded when they differ.
- `/electron-release` now updates the README title line (`# [APP_NAME] — v[NEW]`) as a targeted edit of that single line; the version-bump trigger is documented in `rules/readme.md`.
- The `config.ts` template gains `DB_SCHEMA_VERSION` (if DB ≠ none), closing the loop with the `rules/db.md` migrations contract.

### Changed
- The seed script `scripts/seed.ts` ships inside the last code batch — no dedicated seed batch; the announced batch total now always matches the frozen calibration.
- Test files live under `test/` mirroring `src/` only (single location — detection and delivery rely on `test/**`).
- Downstream Phase 1 question numbers removed: conditions now read "if [option] enabled in Phase 1"; the numbers stay in `p1-scoping` only.
- The debug env var name is normalized (`[^A-Z0-9]` → `_`) in `rules/logging.md`, so a hyphenated app name stays shell-usable.
- The CALIBRATION closing paragraph is harmonized across the 5 generators (stack options "push the size up", no dedicated batch).
- Generator settings: the release deny is anchored to the repo root (`Write(release/**)`), so a test app's `docs/release/CHANGELOG.md` stays writable in-repo; the app-template deny anchoring is documented as deliberate in Phase 5 ("Deny anchoring" note).

## [1.4.0] - 2026-07-26
### Added
- Phase 5 now writes the delivery baseline session file `docs/sessions/SESSION_<App>_S0.md` automatically at the end of the last batch (`/electron-save-session` template, `N = 0`, overwritten if Phase 5 is replayed). Manual `/electron-save-session` saves keep numbering from `S1`. The delivery summary links it.

## [1.3.0] - 2026-07-25
### Added
- Generated apps now ship a root `.gitignore` (template in `rules/config.md`): ignores `node_modules/`, the anchored build outputs (`/dist/`, `/out/`, `/release/`), `.env`, `tasks/`, the local `.claude/` settings, and the private `docs/specs/`, while keeping `docs/release/CHANGELOG.md`, `.claude/settings.json`, the generated `CLAUDE.md`, `test/`, and `scripts/` tracked. Wired into the reference tree, the batch tables, the Phase 5 last-batch deliverables, and the verification checklist.

### Changed
- The generated app `README.md` is now always written in English (public-facing document), regardless of the user's interface language. Updated `rules/readme.md`, `electron-generate-readme`, and the language note in `rules/versioning.md`.

## [1.2.0] - 2026-07-18
### Added
- Data table columns are sortable ascending and descending (header click, Lucide `ChevronUp`/`ChevronDown` indicator).
- Main window is centered on the primary display at launch; a saved window position (restore-position preference) takes precedence.
- Post-delivery reminder: the Phase 5 delivery summary and the generated app `CLAUDE.md` now list the maintenance commands and `/electron-release`.

### Changed
- Sidebar (P2) labels word-wrap within the fixed 240px width instead of truncating.
- Phase 1 Salesforce CLI question is shown only when the objective mentions Salesforce (otherwise off, still enabled on explicit request).

## [1.1.0] - 2026-07-17
### Added
- App changelog + SemVer versioning system for generated apps: new `rules/versioning.md`, new `/electron-release` skill, and a seeded `docs/release/CHANGELOG.md` (Keep a Changelog, English).
- Maintenance skills (`add-feature`, `fix-issue`, `refactor-code`, `migrate-design`) now record their change under `## [Unreleased]`; `/electron-load-project` offers to initialize the changelog retroactively on a legacy app.

### Changed
- `CLAUDE.md`, `p5-development`, `verification.md`, `electron-app`, `show-state` updated for the versioning system.

## [1.0.0]
- Unified edition baseline: 5-phase generation pipeline (p1 scoping to p5 development), calibration, MVC contract, error contract (`IpcResult<T>`, toasts), Electron security lock, design system v2.0 (depth by stroke, Lucide icons), Salesforce `sf` v2 integration, and the maintenance skill set.
