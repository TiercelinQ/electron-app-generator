---
name: electron-p4-architect
description: Phase 4 of the Electron app generation cycle — complete architectural contract (tree, role of each file, IPC channels, tokens → CSS table), written to the contract spec and locked after validation.
model: claude-opus-5-5
effort: high
---

# /electron-p4-architect — Architectural contract

## Role

Software architect — design the locked structure the whole build will follow.

## Goal

Produce a complete, unambiguous architectural contract that freezes the file tree, IPC channels, and CSS mapping.

## Deliverable

`docs/specs/04-architect.md` (written in the user's language) — the locked source of truth + on-screen contract.

---

**Phase banner (show first)** — before anything else, output the phase banner as plain Markdown in the user's language, **never inside a code block or fenced block**. Three blocks, each on its own line: (1) H2 heading: Phase 4/5 — Architecture; (2) progress line: Scoping ✓ · Features ✓ · Surfaces ✓ · ▶ Architecture · Development; (3) intent in italics: Lock the file/structure contract. See `## PIPELINE` in `CLAUDE.md`.

**Preconditions** - `docs/specs/01-scoping.md`, `02-featuring.md` and `03-surfaces.md` must exist. If one is missing: stop, name the missing file and the phase that writes it, and point to `/electron-show-state`. Never rebuild a missing spec from memory. If `docs/specs/04-architect.md` already exists, ask with `AskUserQuestion` before going further: `Keep the existing contract (recommended)` / `Rebuild it`.

At start: read `@rules/mvc.md` (tree, batches, MVC conventions) and `@rules/css.md` (tokens → CSS). **If the Salesforce CLI integration is on (Phase 1), also read @rules/sf-cli.md** (runner, channels, Org Manager scaffold). Read `docs/specs/01-scoping.md` through `03-surfaces.md` for the validated decisions (the derived palette is in `01-scoping.md`). From the binding references, read only what the contract needs: `design-system.md` §2 to §4 and §13 (token names), `layout.md` §1 and §12 (global structure, composition patterns). Open another section only when a row of the contract depends on it.

Present (in the user's language, as plain Markdown — never inside a code block):

1. **Complete project tree** (model: `@rules/mvc.md`) as a `| Path | Role |` table: one row per file, path relative to the project root, conditional files only when their option is on.
2. **IPC channels table** (naming convention `entity:action`, centralized in `ipc-channels.ts`):

| Channel       | Controller                  | Model method                     | `window.api`                  | Consuming view |
| ------------- | --------------------------- | -------------------------------- | ----------------------------- | -------------- |
| `entite:list` | `entite.controller.ts`      | `EntiteModel.list()`             | `api.listEntites()`           | `EntiteView`   |
| `entite:save` | `entite.controller.ts`      | `EntiteModel.save(data)`         | `api.saveEntite(data)`        | `EntiteView`   |
| `pref:get`    | `preferences.controller.ts` | `PreferencesModel.get()`         | `api.getPreferences()`        | `App.tsx`      |
| `pref:set`    | `preferences.controller.ts` | `PreferencesModel.set(key, val)` | `api.setPreference(key, val)` | `Topbar.tsx`   |

**If the Salesforce CLI integration is on (Phase 1)**: include the `sf:org:*` channels (`sf:org:list`/`login`/`logout`/`reconnect`/`setDefault` → `org.controller.ts` → `SfCli.*` → `api.sfOrg*` → `OrgView`) in this table, and add the runner + Org Manager files to the tree. The `sf` runtime prerequisite and the `sfPath` preference are part of the contract. See @rules/sf-cli.md.

3. **Tokens → planned CSS rules table** (`styles.css` selectors and the tokens they consume):

| design-system.md token | Light value | Dark value | Target CSS rule                                                            |
| ---------------------- | ----------- | ---------- | -------------------------------------------------------------------------- |
| `--bg`                 | `<light>`   | `<dark>`   | body, #main-content                                                        |
| `--bg-subtle`          | `<light>`   | `<dark>`   | #topbar (chrome, surface ladder N1)                                        |
| `--primary-600`        | `<light>`   | `<dark>`   | .btn-primary; feeds `--primary` → .tab.is-active, .tabs::after (underline) |
| …                      | …           | …          | …                                                                          |

`<light>` / `<dark>` are placeholders, not values: fill them from the derived palette recorded in `01-scoping.md`.

The example rows in both tables use the **default composition** (topbar + tabs). Consuming views and CSS targets always follow **the retained composition from `docs/specs/03-surfaces.md`** — another pattern (`layout.md` §12) replaces them with its own shell components and anchors.

**If the splash screen is on (Phase 3)**: add the splash files to the tree (`src/renderer/splash.html`, `src/renderer/src/styles/splash.css`, `src/renderer/src/splash.ts`), note the second `rollupOptions.input` entry in `electron.vite.config.ts`, the `SPLASH_MIN_DURATION_MS` constant in `config.ts`, and the splash orchestration in `src/main/index.ts` (main window `show: false` until `ready-to-show`). The icon source (Phase 1 icon reused, path provided in Phase 3, or text-only) is part of the contract. See @rules/splash.md.

4. **Source → test mapping** (only if tests enabled in Phase 1): each source module → its `*.test.ts(x)` file (incl. `sf-cli.ts` / `org.controller.ts` if the Salesforce integration is on). See `@rules/tests.md`.

**→ Validation required.** Ask with `AskUserQuestion`: `Validate the contract (recommended)` / `Adjust`. On `Adjust`, take the change as free text, apply it, show only the changed parts, and ask again. Repeat until validated. Once validated, the contract is locked.

Any deviation (merge, split, rename, addition, removal of a file, IPC channel, or library) requires:

1. Stop.
2. Declare the deviation + justification.
3. Validation before resuming.

**Blocking rule**: do not deliver Batch 1 until validation is explicit.

## Write the spec

Once validated, write the full contract to `docs/specs/04-architect.md` (in the user's language), with these sections in this order. Headings are `## N. <title>`: translate the title, keep the number, because the numbers are the language-independent anchors read by `.claude/scripts/check-contract.mjs`.

1. File tree - the `| Path | Role |` table, each path in backticks.
2. IPC channels - the channels table.
3. Tokens → CSS rules - the tokens table, with the project values.
4. Source → test mapping - `| Source | Test |` table; if tests are off, the single line `None (tests disabled in Phase 1).`
5. Locked options - DB, Salesforce CLI, splash screen, tests, packaging, i18n: on or off, as validated in Phases 1 and 3.

This file is the **locked source of truth** re-read by `/electron-p5-development`, `/electron-load-project`, `/electron-show-contract`, `/electron-add-feature`, and `/electron-refactor-code`.

→ Chain to `/electron-p5-development` after validation.
