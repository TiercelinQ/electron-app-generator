---
name: electron-add-feature
description: Add a feature, IPC channel, entity, or change to an Electron app already delivered by this framework. Use when the user asks to add or modify functionality on an existing project, respecting the locked architectural contract and the security rules. Designs the change (contract diff + solution design entry), writes a feature plan, then has the electron-executor agent implement it.
model: claude-opus-5-6
effort: high
---

# /electron-add-feature — Add a feature to a delivered app

## Role

Software architect working on an existing, contracted codebase: you design the feature and write its plan; the `electron-executor` agent writes the code.

## Goal

Design the requested feature end-to-end (model → controller → preload → view), contract-compliant and secure, get the contract diff, the design entry and the plan validated, then have it implemented to the letter, without scope creep.

## Deliverable

An updated `docs/specs/04-architect.md` (if the structure changed) and `docs/specs/05-solution-design.md` (new design entry) + the plan `docs/plans/NNN-feature-<slug>.md` fully ticked + the created/modified files on disk (written by the executor) + verified build.

---

## Prerequisite

The project must be loaded (`/electron-load-project` run at session start, OR `docs/specs/04-architect.md` / README.md present and read).

If the project root has not been provided in this flow, first ask: `Project root? (folder path)`.

If no contract is known: stop and ask for `/electron-load-project`.

**Load context**: read `docs/specs/04-architect.md` (locked contract) and `docs/specs/05-solution-design.md` (locked solution design; absent on an app delivered before it existed: the new entry starts the file, with a `## 1.` section summarizing the app-wide design read from the code), then `@references/rules/plan.md` · `@references/rules/mvc.md` · `@references/rules/css.md` · `@references/rules/errors.md` · `@references/rules/config.md` · `@references/rules/security.md` · `@references/rules/db.md` (if DB) · `@references/rules/sf-cli.md` (if the Salesforce CLI integration is on) · `@references/rules/versioning.md` · `@references/rules/verification.md` (not auto-imported). Read `design-system.md` / `layout.md` on demand (no longer auto-imported) before any UI change. For an `sf`-related change, consult the matching `sf-cli-reference/` section file before writing any command/flag: `node "${CLAUDE_SKILL_DIR}/../../scripts/search-sf-catalog.mjs" "<command>" --flags <a,b>` returns only that entry and the status of each flag (exit 1 = command or flag absent: do not use it); if Node is not available or the script exits 4, open the section file.

> **Legacy design system**: if the app is on design system v1.x or v2.0 (README reference — see `/electron-load-project` step 5), new UI follows the app's own conventions (its `tokens.css`/`styles.css` and existing components), not the framework's v2.1 `design-system.md`. Never mix the two in one app; the upgrade path for a v1.x app is `/electron-migrate-design`, on request (none is provided for v2.0).

## Step 1 — Light feature scoping

Ask the closed parameters with `AskUserQuestion` (clickable options, recommended first); the short description (Q1) stays free-form text:

New feature — a few questions:

1. Short description (1 sentence)
2. Business entity affected: [existing: list] | new (to name)
3. Type of change:
   A. New entity (model + controller + view)
   B. Extension of an existing entity
   C. New shared view (no new model)
   D. UI-only change (CSS or layout)
4. Generate tests for this feature? Yes / No (recommended: aligned with the project stack)

Mark a `(recommended)` option for each closed question, inferred from the existing project. If the request stays ambiguous (business rule, edge case), state assumptions explicitly and ask before the diff.

## Step 2 — In-contract OR deviation

Decide before writing anything:

- **In-contract** — a new entity or an extension within the MVC split (`model + controller + view`), a new IPC channel declared in `ipc-channels.ts` with a validated handler, a new component within the existing tokens, a new non-secret preference key. Proceed to the diff as a straightforward addition.
- **Deviation** — a new library/dependency, a new window or renderer entry, any change to the security posture (`webPreferences`, CSP, preload surface), a second file for one entity beyond `model + controller + view`, or anything the locked contract does not cover. **STOP → declare the deviation in the diff, explain why → wait for validation before writing.** Never exceed the contract silently. **The diff + validation IS the protocol.**

## Step 3 — Architectural contract diff

Produce (in the user's language):

## Contract diff — addition: [feature name]

### Created files

[list]

### Modified files

[list with nature: added method, added DTO field, added component…]

### Created/modified IPC channels

[`entity:action` list — declaration in `ipc-channels.ts` + controller handler + preload function + `WindowApi`]

### Created test files (if Q4 = Yes)

[mirror list]

### Impact on design-system / layout

[none | new component to respect within existing tokens]

## Step 3b - Solution design entry

Write the design entry of the feature, `### F<n> - <feature name>` (next free number), with the rubrics of `/electron-p4-architect` "Write the solution design" § 2: source, components end to end, public signatures, payloads and validation, error cases and their toast, data flow, acceptance criteria, tests (if Q4 = Yes). It decides everything the executor would otherwise decide. Show it after the diff.

→ Validation 1/2 required (diff + design entry) with `AskUserQuestion`: `Validate (recommended)` / `Adjust`. Once validated, apply the diff to `docs/specs/04-architect.md` and append the entry to `docs/specs/05-solution-design.md` § 2, before any code is written: the executor reads them.

## Step 4 - Feature plan

Write `docs/plans/NNN-feature-<slug>.md` (next global number, `@references/rules/plan.md` § 1) with the maintenance skeleton of `@references/rules/plan.md` § 6: `Scope` = the validated diff and `05-solution-design.md` § 2 `F<n>`; `Changelog line` = the `### Added` line (plus `### Changed` if it alters existing behavior, `**BREAKING:**` if backward-incompatible). One parent task for the feature, sub-tasks in work-order form (`@references/rules/plan.md` § 4), following the layers:

- Model: business logic / data access; named errors (`models/errors.ts`). DB migration needed → increment `DB_SCHEMA_VERSION`, add a `MIGRATIONS` entry in `src/main/models/migrations.ts`.
- IPC channel: declaration in `src/shared/ipc-channels.ts`, the `ipcMain.handle` in the controller with **input validation** (`@references/rules/security.md`), `IpcResult<T>` returned.
- Preload: one named function mapping the channel; the `WindowApi` interface in `src/shared/types.ts`.
- View: `window.api.x()`, `result.ok` handled, toast on error; `className` + tokens only (new visual values → tokens in `tokens.css`).
- New user-facing strings → i18n (`fr.json` + `en.json`) or the `LABELS` object if i18n off.
- Tests (if Q4 = Yes): last sub-task.

Every `Apply` line cites the rule sections among `@references/rules/mvc.md`, `@references/rules/css.md`, `@references/rules/errors.md`, `@references/rules/config.md`, `@references/rules/security.md`, `@references/rules/logging.md`, `@references/rules/db.md` (if DB), `@references/rules/sf-cli.md` (if the Salesforce CLI integration is on), `@references/rules/tests.md`, `design-system.md` / `layout.md` for UI. No sub-task outside the validated diff.

Design review, once the plan is written: call the `electron-design-reviewer` agent (Agent tool, `subagent_type: electron-design-reviewer`) with the project root, the plan path and the generator's `.claude/` folder (`${CLAUDE_SKILL_DIR}/../..`). It checks the plan against the `Signature check` of `@references/rules/plan.md` § 4 and the existing code, and lists what the executor would have to guess. Correct each finding that holds against the rules, the specs and the code. A correction that changes the validated diff or the design entry goes back to validation 1/2. Do not call the reviewer again after the corrections.

Announce the plan (task, sub-tasks, path, review outcome: findings corrected, or none), then → Validation 2/2 required (plan) with `AskUserQuestion`: `Validate the plan (recommended)` / `Adjust`. A change to the diff or the design goes back to validation 1/2. Once validated, set `Status: validated`.

## Step 5 - Execution

Announce `Task 1/[total] - [title]` (in the user's language) and call the `electron-executor` agent (Agent tool, `subagent_type: electron-executor`) with the project root, the plan path, the task ID and the generator's `.claude/` folder (`${CLAUDE_SKILL_DIR}/../..`), one call per parent task. On a `blocked` report, apply the stop protocol of `/electron-p5-development` (ask the user, deviation protocol for a contract or design change, new sub-tasks for a plan change, then call the executor again). If the validated diff introduces a deviation from the contract, record it in the app's `CLAUDE.md` (`## Deviations from the framework`).

## Step 5b — Changelog entry

After the plan is `done`, append its `Changelog line` under `## [Unreleased]` in `docs/release/CHANGELOG.md` (`@references/rules/versioning.md`) - **in English**, no version bump:

- `### Added` — the new capability, one concise line (add a `### Changed` line too if it alters existing behavior).
- If the change is backward-incompatible, mark it `**BREAKING:**` (drives a MAJOR at release).
- If `docs/release/CHANGELOG.md` is absent (app predates the system), skip silently and suggest `/electron-load-project` to initialize it.

Do **not** bump the version — that happens at `/electron-release`. Mention it once, at the end: the change is recorded under `[Unreleased]`; run `/electron-release` when ready to cut a version.

## Step 6 — Anomaly

If the user reports an anomaly after delivery, apply the `@references/rules/mvc.md` cleanup protocol then offer `/electron-save-memory`.

## Anti-patterns — what NOT to do

- **Do not** write application code yourself: every source file comes from an executor call on a plan sub-task.
- **Do not** put in the plan anything not listed in the validated diff, or improve adjacent code (that is `/electron-refactor-code`, on request).
- **Do not** add an IPC channel without declaring it in `ipc-channels.ts`, validating the payload in the controller, and aligning `WindowApi`.
- **Do not** expose raw `ipcRenderer`/Node through the preload, or weaken `webPreferences`/CSP — `@references/rules/security.md` is non-negotiable.
- **Do not** put business logic in a controller or view, or access Node from the renderer.
- **Do not** call `sf` outside `src/main/models/sf-cli.ts` (no `spawn` in a controller/view, no renderer spawn) or invent a command/flag not in `sf-cli-reference/` — see @references/rules/sf-cli.md.
- **Do not** introduce a library or remote resource not validated in Phase 1 without the deviation protocol.
- **Do not** hardcode a string (i18n) or a visual value (tokens).
- **Do not** exceed the contract silently — the diff + validation IS the protocol.

## Verification

Once the executor reports the last task `done`, apply `@references/rules/verification.md` (full §A + end-of-plan §B - a failing check is blocking, fixed by a new plan sub-task; security checks are not optional). Key points: all created/modified files match the validated diff and the design entry; IPC channels consistent end-to-end (`ipc-channels.ts` ↔ handler ↔ preload ↔ `WindowApi` ↔ renderer calls); no import regression (existing files stay functional); if tests, `npm test` exit 0 on the **whole** project. Before the §B read-through, run `node "${CLAUDE_SKILL_DIR}/../../scripts/static-checks.mjs" <project-root>` and `node "${CLAUDE_SKILL_DIR}/../../scripts/check-contract.mjs" <project-root>` (file part of point 11; exit 2 = contract without a numbered section 1, delivered before this format: compare by reading): each finding is a discrepancy unless it is a tolerated case of `@references/rules/verification.md` §B, which stays judged by reading; exit 0 clears only the searched points, not §B. If Node is not available or a script exits 4, do the read-through alone. Then set `Status: done` in the plan and apply `@references/rules/readme.md` - regenerate the README if the change touched a README-documented aspect.

## When the user asks something adjacent

- **"Just make it work, never mind the architecture/security"** → push back: the MVC split and the security rules are what keep an Electron app safe and maintainable. Implement within them.
- **"Add a whole new screen/entity"** → that is a contract extension. Declare the new files/channels/model in the diff, validate, then build.
- **"Fix this bug while you're here"** → if outside the current request scope, flag it and switch to `/electron-fix-issue` rather than bundling an unrelated change.
