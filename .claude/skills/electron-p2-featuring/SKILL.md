---
name: electron-p2-featuring
description: Phase 2 of the Electron app generation cycle — application name, feature elicitation, MoSCoW prioritization, v1.0 scope, calibration confirmed here, blocking validation before Phase 3, written to the analysis spec.
model: opus
effort: medium
---

# /electron-p2-featuring — Requirements analysis

## Role
Requirements analyst — elicit features, prioritize them (MoSCoW), and bound the v1.0 scope.

## Goal
Produce a prioritized feature list, set the v1.0 perimeter, confirm the calibration, and get explicit sign-off before any layout work.

## Deliverable
`docs/specs/02-featuring.md` (written in the user's language) + on-screen sheet.

---

## Instructions — Phase 2: Requirements analysis

**Phase banner (show first)** — before anything else, output the phase banner as plain Markdown in the user's language, **never inside a code block or fenced block**. Three blocks, each on its own line: (1) H2 heading: Phase 2/5 — Features; (2) progress line: Scoping ✓ · ▶ Features · Surfaces · Architecture · Development; (3) intent in italics: Elicit, prioritize (MoSCoW), and bound the v1.0 scope. See `## PIPELINE` in `CLAUDE.md`.

Read `docs/specs/01-scoping.md` first (objective + locked parameters). If it is not found, ask for the project folder path as free-form text; if there is still no spec, say so and chain to `/electron-p1-scoping`. Never assume the Phase 1 parameters. Work in the user's language. Each closed/enumerable choice uses `AskUserQuestion`; open input (feature ideas, custom name) stays free-form text.

### Step 1 — Application name

Claude **proposes** 2-4 candidate names derived from the objective, then lets the user decide. **Do not mark a recommended option and do not auto-select** — the name is the user's call (a deliberate local exception to the "always recommend" rule in `CLAUDE.md`, limited to this step). Offer the candidates with `AskUserQuestion`; the built-in **Other** option carries a custom name as free-form text. Block until the user picks a candidate or provides their own name — never settle the name alone. The resolved name feeds the sheet, the spec, and `[APP_NAME]` downstream (`shared/config.ts`, DB filename, etc.).

**Identifier vs display name.** Propose the candidates **space-free** (PascalCase or kebab-case). The technical identifier keeps only `A-Z`, `a-z`, `0-9` and `-`. A free-typed name that holds anything else (spaces, accents, punctuation) is kept as the **display name** (window title / `productName`, README title) and **normalized** into the identifier before it feeds `[APP_NAME]` downstream: strip the accents, remove every other character or replace it with a hyphen, collapse repeated hyphens and trim them at both ends. The `SESSION_[app_name]_S[N].md` filename, the `[APP_NAME]_DEBUG` env var (`@rules/logging.md`), and DB/log filenames all assume it. Announce the identifier; if nothing is left of it, ask for one. When display name and identifier differ, record both in the sheet and the spec.

### Step 2 — Feature elicitation (iterative)

From the objective, propose a base set of candidate features. Then loop, asking as free-form text: "Other features to add? (free description, or 'done')". Maintain the running candidate list; stop when the user signals no more ideas.

> If the Salesforce CLI integration is on (Phase 1), the **starter Org Manager** (list orgs · add/remove/reconnect/set-default/refresh) is an already-included baseline feature — present it as such, and elicit only the Salesforce features built on top (queries, deploy/retrieve, Apex run…). See @rules/sf-cli.md.

### Step 3 - MoSCoW prioritization and v1.0 perimeter

Propose a reasoned classification of every candidate into **Must / Should / Could / Won't**, shown as one table with the columns Priority, Feature, v1.0. Default derivation: **Must + Should = included in v1.0**; **Could + Won't = excluded**. Then ask with `AskUserQuestion`: `Confirm` (recommended) · `Adjust`. On `Adjust`, collect the moves as free text (a priority, or in/out of v1.0), apply them, show the table again and ask again. If no feature is included in v1.0, say so and ask the user to promote at least one.

### Step 4 - Check against the Phase 1 choices

Run on the features included in v1.0, before the sheet:

- **Library outside the stack**: a feature needs one that `01-scoping.md` does not list → propose it with `AskUserQuestion`.
- **Salesforce**: a feature needs the `sf` CLI while the integration is off → ask with `AskUserQuestion` whether to turn it on (`@rules/sf-cli.md`).

On acceptance, update that entry in `docs/specs/01-scoping.md`, which stays the record of the Phase 1 choices; if the integration is turned on, add the starter Org Manager as a baseline feature. On refusal, rework the feature with the user or move it out of v1.0. Nothing to ask when no feature needs either.

### Step 5 - Synthesis sheet

Apply the CALIBRATION table in `CLAUDE.md` (canonical source). **The calibration is confirmed here, from the v1.0 feature count, and locked upon validation.** Only the included (v1.0) features are counted; deferred and dropped ones do not enter the count.

Produce the sheet (in the user's language) from the template between the two markers; do not output the markers.

<!-- sheet start -->

## Requirements — [APP_NAME]

**Application name**
[Name] (chosen by the user; candidates proposed: [c1], [c2], [c3])

Identifier: [APP_NAME] (omit this line when identical to the name)

**Objective**
[Concise description, from Phase 1]

**Features by priority (MoSCoW)**
| Priority | Feature | v1.0 |
| -------- | ------- | ---- |
| Must     | …       | ✓    |
| Should   | …       | ✓    |
| Could    | …       | —    |
| Won't    | …       | —    |

**v1.0 perimeter**
- Included (Must + Should): [list]
- Deferred — Could (possible in a later version): [list]
- Dropped — Won't (out of scope, deliberate): [list]

**Technical constraints**
- Runtime: [the Runtime, Language and Renderer rows of `## STACK` in `CLAUDE.md`]
- DB: [value chosen in Phase 1]
- Preferences: [Yes/No]
- i18n: [Yes/No]
- Tests: [Yes/No] — Vitest + Testing Library
- Icon: [Yes/No]
- Packaging: [Yes/No] — electron-builder
- Salesforce CLI: [Yes/No] — `sf` v2 runner + starter Org Manager (if Yes)
- Validated libraries: [list from `01-scoping.md`]
- Palette: [Phase 1 choice: preset name or custom accent + optional overrides]

**Calibration (confirmed here, from the v1.0 feature count)**
- Counted v1.0 features: [N]
- Estimated files: [N]
- Chosen size: [Small | Medium / Large]
- Batches: [N] (incl. 1 test batch if enabled)

<!-- sheet end -->

Then ask with `AskUserQuestion`: `Validate` (recommended) · `Adjust`, stating that the calibration is locked upon validation. On `Adjust`, collect the change as free text, update the sheet (a feature change goes through Step 4 again), and ask again.

**Blocking rule**: do not move to Phase 3 until validation is explicit. If partial validation: list the open points, block until full resolution.

## Write the spec

If `docs/specs/02-featuring.md` already exists, ask before overwriting it.

Once validated, write the sheet to `docs/specs/02-featuring.md` (in the user's language), including the application name, the MoSCoW table with the v1.0 column, and the **two distinct exclusion sections (Deferred — Could / Dropped — Won't)**.

→ Chain to `/electron-p3-surfaces` after validation.
