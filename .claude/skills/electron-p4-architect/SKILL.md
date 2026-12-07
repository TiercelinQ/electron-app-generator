---
name: electron-p4-architect
description: Phase 4 of the Electron app generation cycle - complete architectural contract (tree, role of each file, IPC channels, tokens to CSS table), complete solution design (app-wide design and one design entry per feature), both locked after validation, then the creation plan derived from them and validated before Phase 5.
model: claude-opus-5-5
effort: high
---

# /electron-p4-architect — Architectural contract

## Role

Software architect - design the locked structure, the complete solution and the plan the whole build will follow to the letter.

## Goal

Produce a complete, unambiguous contract and solution design that leave no decision to the developer, then derive from them a plan of self-sufficient work orders.

## Deliverable

`docs/specs/04-architect.md` + `docs/specs/05-solution-design.md` (locked) + `docs/plans/000-create-<app-slug>.md` (validated), all written in the user's language.

---

**Phase banner (show first)** — before anything else, output the phase banner as plain Markdown in the user's language, **never inside a code block or fenced block**. Three blocks, each on its own line: (1) H2 heading: Phase 4/5 — Architecture; (2) progress line: Scoping ✓ · Features ✓ · Surfaces ✓ · ▶ Architecture · Development; (3) intent in italics: Lock the contract and the solution design, then plan the build. See `## PIPELINE` in `CLAUDE.md`.

**Preconditions** - `docs/specs/01-scoping.md`, `02-featuring.md` and `03-surfaces.md` must exist. If one is missing: stop, name the missing file and the phase that writes it, and point to `/electron-show-state`. Never rebuild a missing spec from memory. If `docs/specs/04-architect.md` already exists, ask with `AskUserQuestion` before going further: `Keep the existing contract (recommended)` / `Rebuild it`. Same question for `docs/specs/05-solution-design.md` and for `docs/plans/000-create-*.md` when they exist; rebuilding the contract rebuilds the design and the plan too.

At start: read `@references/rules/mvc.md` (tree, MVC conventions), `@references/rules/css.md` (tokens → CSS) and `@references/rules/plan.md` (plan format, work-order anatomy) and `standards/INDEX.md` (official standards catalog, cited by entry in the plan). Read `@references/rules/errors.md`, `@references/rules/security.md` and `@references/rules/db.md` (if DB) before writing the solution design: its entries apply them. **If the Salesforce CLI integration is on (Phase 1), also read @references/rules/sf-cli.md** (runner, channels, Org Manager scaffold). Read `docs/specs/01-scoping.md` through `03-surfaces.md` for the validated decisions (the derived palette is in `01-scoping.md`). From the binding references, read only what the contract needs: `design-system.md` §2 to §4 and §13 (token names), `layout.md` §1 and §12 (global structure, composition patterns). Open another section only when a row of the contract depends on it.

Present (in the user's language, as plain Markdown — never inside a code block):

1. **Complete project tree** (model: `@references/rules/mvc.md`) as a `| Path | Role |` table: one row per file, path relative to the project root, conditional files only when their option is on.
2. **IPC channels table** (naming convention `entity:action`, centralized in `ipc-channels.ts`):

| Channel       | Controller                  | Model method                     | `window.api`                  | Consuming view |
| ------------- | --------------------------- | -------------------------------- | ----------------------------- | -------------- |
| `entite:list` | `entite.controller.ts`      | `EntiteModel.list()`             | `api.listEntites()`           | `EntiteView`   |
| `entite:save` | `entite.controller.ts`      | `EntiteModel.save(data)`         | `api.saveEntite(data)`        | `EntiteView`   |
| `pref:get`    | `preferences.controller.ts` | `PreferencesModel.get()`         | `api.getPreferences()`        | `App.tsx`      |
| `pref:set`    | `preferences.controller.ts` | `PreferencesModel.set(key, val)` | `api.setPreference(key, val)` | `Topbar.tsx`   |

**If the Salesforce CLI integration is on (Phase 1)**: include the `sf:org:*` channels (`sf:org:list`/`login`/`logout`/`reconnect`/`setDefault` → `org.controller.ts` → `SfCli.*` → `api.sfOrg*` → `OrgView`) in this table, and add the runner + Org Manager files to the tree. The `sf` runtime prerequisite and the `sfPath` preference are part of the contract. See @references/rules/sf-cli.md.

3. **Tokens → planned CSS rules table** (`styles.css` selectors and the tokens they consume):

| design-system.md token | Light value | Dark value | Target CSS rule                                                            |
| ---------------------- | ----------- | ---------- | -------------------------------------------------------------------------- |
| `--bg`                 | `<light>`   | `<dark>`   | body, #main-content                                                        |
| `--bg-subtle`          | `<light>`   | `<dark>`   | #topbar (chrome, surface ladder N1)                                        |
| `--primary-600`        | `<light>`   | `<dark>`   | .btn-primary; feeds `--primary` → .tab.is-active, .tabs::after (underline) |
| …                      | …           | …          | …                                                                          |

`<light>` / `<dark>` are placeholders, not values: fill them from the derived palette recorded in `01-scoping.md`.

The example rows in both tables use the **default composition** (topbar + tabs). Consuming views and CSS targets always follow **the retained composition from `docs/specs/03-surfaces.md`** — another pattern (`layout.md` §12) replaces them with its own shell components and anchors.

**If the splash screen is on (Phase 3)**: add the splash files to the tree (`src/renderer/splash.html`, `src/renderer/src/styles/splash.css`, `src/renderer/src/splash.ts`), note the second `rollupOptions.input` entry in `electron.vite.config.ts`, the `SPLASH_MIN_DURATION_MS` constant in `config.ts`, and the splash orchestration in `src/main/index.ts` (main window `show: false` until `ready-to-show`). The icon source (Phase 1 icon reused, path provided in Phase 3, or text-only) is part of the contract. See @references/rules/splash.md.

4. **Source → test mapping** (only if tests enabled in Phase 1): each source module → its `*.test.ts(x)` file (incl. `sf-cli.ts` / `org.controller.ts` if the Salesforce integration is on). See `@references/rules/tests.md`.

5. **Solution design** (see "Write the solution design" below for the content): the app-wide design, then one design entry per feature retained in `02-featuring.md`. Show it after the tables, feature by feature.

**→ Validation 1/2 required (contract + solution design).** Ask with `AskUserQuestion`: `Validate the contract and the solution design (recommended)` / `Adjust`. On `Adjust`, take the change as free text, apply it, show only the changed parts, and ask again. Repeat until validated. Once validated, the contract and the solution design are locked.

Any deviation (merge, split, rename, addition, removal of a file, IPC channel, or library, or a change to a solution design entry) requires:

1. Stop.
2. Declare the deviation + justification.
3. Validation before resuming.

**Blocking rule**: do not chain to Phase 5 until both validations (contract + solution design, then plan) are explicit.

## Write the spec

Once validated, write the full contract to `docs/specs/04-architect.md` (in the user's language), with these sections in this order. Headings are `## N. <title>`: translate the title, keep the number, because the numbers are the language-independent anchors read by `.claude/scripts/check-contract.mjs`.

1. File tree - the `| Path | Role |` table, each path in backticks.
2. IPC channels - the channels table.
3. Tokens → CSS rules - the tokens table, with the project values.
4. Source → test mapping - `| Source | Test |` table; if tests are off, the single line `None (tests disabled in Phase 1).`
5. Locked options - DB, Salesforce CLI, splash screen, tests, packaging, i18n: on or off, as validated in Phases 1 and 3.

This file is the **locked source of truth** re-read by `/electron-p5-development`, `/electron-load-project`, `/electron-show-contract`, `/electron-add-feature`, and `/electron-refactor-code`.

## Write the solution design

Write `docs/specs/05-solution-design.md` (in the user's language) right after the contract. It decides everything the developer would otherwise decide: if a line is about to say "as appropriate", "etc." or "handle errors", decide instead. Headings `## N. <title>`: translate the title, keep the number (language-independent anchors read by `.claude/scripts/check-contract.mjs`).

1. Application design - app-wide decisions, each one concrete:
   - Data flow: the path of a user action through view, hook, `window.api`, preload, controller, model, storage.
   - State: what lives in React state, in hooks, in the main process, in preferences (every preference key with its type and default).
   - Errors: every named error class of `src/main/models/errors.ts`, the toast type and the message key it maps to (`@references/rules/errors.md`).
   - Logging: the business steps logged at `info` (`@references/rules/logging.md`).
   - Security: the validation of each kind of input, path confinement, the constant external URLs if any (`@references/rules/security.md`).
   - Persistence: tables or files, columns or fields, schema version 1 (`@references/rules/db.md` if DB).
   - App conventions: i18n key namespaces, naming of entities.
2. Feature design - one entry per feature retained in `02-featuring.md`, headed `### F<n> - <feature name>`, numbered in the plan order:
   - Source: the `02-featuring.md` feature and its MoSCoW priority.
   - Components end to end: model, controller, IPC channels, preload methods, `WindowApi` members, view, hook, CSS rules - each a path or name of the contract.
   - Data tables (only if a view of the feature shows one): each column with its sort type (`text`, `number`, `date`) and the value it sorts on, and the actions column named as not sortable (`layout.md` § 8, `hooks/useSortableTable.ts` of `@references/rules/mvc.md`). Add `hooks/useSortableTable.ts` to the contract tree for the first such feature.
   - Public signatures: TypeScript signatures of the model methods, controller handlers and `window.api` members, each passing the `Signature check` of `@references/rules/plan.md` § 4.
   - Payloads and validation: shape of each payload and the checks the controller applies (type, required fields, bounds, format).
   - Error cases: each case, the error class raised, the toast shown (type + message key).
   - Data flow: the numbered steps of the main scenario.
   - Acceptance criteria: copied from `02-featuring.md`, made checkable.
   - Tests (only if tests are on): test files and the behaviors each one asserts (`@references/rules/tests.md`).

Like the contract, the solution design is **locked**: any later change follows the deviation protocol above.

## Write the plan

Once validation 1/2 is given, derive `docs/plans/000-create-<app-slug>.md` from the contract and the solution design, following `@references/rules/plan.md` (§ 5 creation plan, § 4 work-order anatomy). The plan adds no decision: every `Files`, `Implement` and `Apply` line traces to the contract, the design or a rule. In `Apply`, cite next to the rule sections the `standards/` entries that govern the sub-task (open only the entries the `INDEX.md` map points to), and `layout.md` § 8 Data table for the view sub-task of a feature with a data table. `Status: draft`.

Design review, once the plan is written: call the `electron-design-reviewer` agent (Agent tool, `subagent_type: electron-design-reviewer`) with the project root, the plan path and the generator's `.claude/` folder (`${CLAUDE_SKILL_DIR}/../..`). It checks the design and the plan against the `Signature check` of `@references/rules/plan.md` § 4 and lists what the executor would have to guess. Correct each finding that holds against the rules and the specs. A correction that changes `04-architect.md` or `05-solution-design.md` is a deviation: show only the changed parts and go back to validation 1/2. Do not call the reviewer again after the corrections.

Announce it in the user's language: the list of parent tasks (`T<n> - <title>`, sub-task count), the review outcome (findings corrected, or none), then the path of the plan file.

**→ Validation 2/2 required (plan).** Ask with `AskUserQuestion`: `Validate the plan (recommended)` / `Adjust`. On `Adjust`, apply the change and ask again; a change that alters the contract or the solution design goes back to validation 1/2. Once validated, set `Status: validated`.

→ Chain to `/electron-p5-development` after validation.
