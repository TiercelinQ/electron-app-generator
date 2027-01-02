---
name: electron-load-project
description: Load an existing Electron project (Phase 5 complete) from its specs and README — bring the generator rules to bear on already-delivered code. Invoke from the target project root.
model: claude-sonnet-5-6
effort: low
---

# /electron-load-project — Load an existing project

## Role

Onboarding analyst — take charge of a delivered codebase under the generator rules.

## Goal

Understand the project's structure and confirm the rules apply to any later change.

## Deliverable

A confirmation block (in the user's language) of the loaded project, followed by what the user must know before a change.

## Questions and replies

- Ask only the questions and validations that this skill, or a rule it applies, calls for. For any other unclear detail, choose the most sensible option, keep going and say what you chose: here this wins over the "ask if uncertain" lines of `CLAUDE.md` (REASONING). Otherwise, stop to ask only before a step that is risky or hard to undo and that the user has not approved.
- The short confirmations and the lists asked for in `CLAUDE.md` (COMMUNICATION) are a default, not a limit: use full sentences to explain a choice, a risk, a failure or what a question changes.

---

Prerequisite: invoked from the target project root, `.claude/` present.

> If the project root has not been provided in this flow, first ask: `Project root to load? (folder path)`. Read everything below relative to that root.

1. **Read the source of truth in priority order:**
   - `docs/specs/04-architect.md` (locked contract - most reliable). If present, it is authoritative for the structure and the IPC channels. `docs/specs/05-solution-design.md` (locked with it) is authoritative for the behavior of each feature.
   - Other `docs/specs/*` for the scoping/analysis/layout decisions.
   - `README.md` at the root. If both specs and README are absent: offer `/electron-generate-readme` and stop.
1b. **Read the plans**: list `docs/plans/*.md` and read each header (`Type`, `Status`, `Current task`). Report every plan `in-progress` or `blocked` (with its `Blocked` section) and propose to resume it with the skill that owns its type (`create` → `/electron-p5-development`, `feature` → `/electron-add-feature`, `fix` → `/electron-fix-issue`, `refactor` → `/electron-refactor-code`). Absent folder: an app delivered before plans existed, nothing to report.
2. **Detect `test/`** via `Glob` with the pattern `test/**/*.test.*` → count the files for the Tests line.
3. Read `package.json` + walk `src/` to confirm the structure (shared / main / preload / renderer).
4. Confirm take-over with this block (in the user's language). Its labels and their order are fixed. Leave out a line that does not apply to this project, and write below the block, in sentences, what the user must know before a change (deviation, blocked plan, file that could not be read):

Project loaded: [APP_NAME] v[VERSION]

Stack : Electron [v] · React [v] · TypeScript
DB : [value]
Entities detected: [list]
IPC channels: [count]
Tests : [present ([N] files) | absent]
Salesforce CLI: [enabled (sf v2 runner) | disabled]
Design system: [v2.1 | v2.0 (maintained as is) | v1.x (legacy)]
Changelog: [present (top vX.Y.Z, [N] unreleased entries) | absent (init offered)]
Specs: [docs/specs present: yes/no]
Plans: [N plans, [list of in-progress / blocked: NNN-<type>-<slug> (T<n>.<m>)] | none]

Generator rules applied. Ready for: development · fixes · improvements · adjustments.

5. **Design system version check.** Read the design-system version the app's `README.md` references (every generated app records it); confirm with legacy markers if needed (`@fortawesome/fontawesome-free` in `package.json`, `--radius: 0px` in `tokens.css`). If the app is on **v1.x** and its README carries no "conversion declined" note (`v2.0` or `v2.1`), propose **once**, right after the confirmation block: convert to v2.1 with `/electron-migrate-design` (recommended). If the user declines, append `(v2.1 conversion declined on [date])` to the README's design-system reference line and do not re-propose — only on explicit request. **A v1.x or v2.0 app is maintained in its own conventions** (its `tokens.css`/`styles.css` and existing code are the visual reference); never mix v2.1 visuals into it. A v2.0 app gets no migration proposal: no v2.0 to v2.1 path is provided.
   5b. **Changelog / versioning check (retroactive init).** Look for `docs/release/CHANGELOG.md`. If **present**, read the top released version and count the `## [Unreleased]` entries for the confirmation block. If **absent** (app predates the versioning system), propose **once**, right after the confirmation block: initialize it with `/electron-release`'s format via a seed — read the current version from `package.json` `"version"` (fallback `src/shared/config.ts` `APP_VERSION`), create `docs/release/CHANGELOG.md` (create `docs/release/`) with the Keep a Changelog preamble, an empty `## [Unreleased]`, and a `## [<current-version>] - <YYYY-MM-DD>` block noting the baseline (`### Added` / `- Baseline (changelog started).`). Proposed, not imposed; if the user declines, do not re-propose (only on explicit request). Follow `@references/rules/versioning.md` for the shape.
6. Read and apply all rules (`CLAUDE.md`, `@references/rules/plan.md` · `@references/rules/mvc.md` · `@references/rules/css.md` · `@references/rules/errors.md` · `@references/rules/config.md` · `@references/rules/security.md` · `@references/rules/logging.md` · `@references/rules/tests.md` (if tests present) · `@references/rules/sf-cli.md` (if the project has the Salesforce integration) · `@references/rules/versioning.md` · `@references/rules/verification.md`, `design-system.md`, `layout.md`) to any later change. The `references/rules/*` are not auto-imported: read them before any code change. On a v1.x or v2.0 app (step 5), the app's own design system version wins over the framework's `design-system.md` for visual conventions.
7. Any structural or security deviation detected between the code and the rules (or vs `docs/specs/04-architect.md`): report it, do not fix without a request (hand off to `/electron-fix-issue` or `/electron-refactor-code`).
