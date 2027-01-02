---
name: electron-generate-readme
description: Analyze the specs and source of an existing Electron project and generate its README.md (objective, features, stack, tree, IPC channels, conventions, installation). Invoke from the target project root.
model: claude-sonnet-5-6
effort: low
---

# /electron-generate-readme — Generate the README.md

## Role

Technical writer — produce an accurate project README from specs + code.

## Goal

Write a README that reflects what was actually built.

## Deliverable

`README.md` at the project root.

## Questions and replies

- Ask only the questions and validations that this skill, or a rule it applies, calls for. For any other unclear detail, choose the most sensible option, keep going and say what you chose: here this wins over the "ask if uncertain" lines of `CLAUDE.md` (REASONING). Otherwise, stop to ask only before a step that is risky or hard to undo and that the user has not approved.
- The short confirmations and the lists asked for in `CLAUDE.md` (COMMUNICATION) are a default, not a limit: use full sentences to explain a choice, a risk, a failure or what a question changes.

---

Prerequisite: invoked from the target project root.

Use the native Claude Code tools (no shell — Windows-compatible):

1. **Sources, in priority**: `docs/specs/*` (especially `04-architect.md`) for the intended structure, then the real code:
   - List source files via `Glob` `src/**/*` (exclude `node_modules/`, `out/`, `dist/`).
   - Read `package.json`, `src/shared/` (config, ipc-channels, types), `src/main/models/`, `src/main/controllers/`, `src/preload/`, `src/renderer/src/views/`, `src/renderer/src/styles/`.
   - Detect `test/` via `Glob` `test/**/*.test.*`.
   - When specs and code disagree, the code is what shipped — describe the code and note the divergence.
2. Generate `README.md` at the root via `Write`. Write the README in English (public-facing document) — see `@references/rules/readme.md`. The template sets the sections and their order, not their length: give each one the detail its reader needs, leave out a section that has no content in this project, and never copy the bracketed text or the HTML comments as they are, they are instructions:

```markdown
# [APP_NAME] — v[VERSION]

## Objective

[Inferred from docs/specs, config.ts and the structure: what it does, for whom, and the problem it solves]

## Features

- [Inferred from the present views/ and controllers/]

## Technical stack

- OS: Windows · Runtime: Node.js 24 LTS+ · Electron ≥ 42 · React 19 · TypeScript strict · Icons: Lucide (`lucide-react`)
- DB: [inferred from package.json and models/]
- i18n: [Yes/No — inferred from src/renderer/src/i18n/]
- Salesforce CLI: [Yes/No — inferred from src/main/models/sf-cli.ts + the `sfPath` preference]
- Tests: [Yes (Vitest + Testing Library) | No — inferred from the presence of test/]

## Architecture

[Actual file tree with the role of each file]

## IPC channels

[table channel → controller → model → renderer usage]

## Database schema

[Section included only if a DB is used: tables, columns, version]

## Conventions

[MVC, CSS tokens, toasts, security — pointer to the rules]

## Prerequisites

<!-- Only if the Salesforce CLI integration is on: the `sf` v2 CLI must be installed and on the PATH (or set the `sfPath` preference). The official standalone installer ships its own Node and avoids the npm `.cmd` shim. The Salesforce DX tooling is an optional recommendation, not required. -->

## Installation

npm install
npm run dev # development
npm run typecheck # TypeScript verification
npm run lint # ESLint
npm run build # build without packaging
npm run dist # Windows packaging (if enabled)

## Tests

[Section included only if test/ detected]
npm test

## Palette

[Name or custom accent (+ any explicit overrides) inferred from tokens.css — neutrals and semantics derived from the accent (design-system v2.1); otherwise default "Steel Blue" palette]
```

<!-- If better-sqlite3: run `npx electron-builder install-app-deps` after `npm install` -->

3. Write the file via `Write` (never `cat`/heredoc — Windows-incompatible).
4. If a fact is undeterminable from specs + code: ask with `AskUserQuestion` (clickable options) before writing only when the README would be wrong without it. Otherwise write what the code shows, leave the fact out and say so.

Confirm with: `README.md generated at the project root.`, then, if any, the sections left out, the facts not found and the divergences between specs and code.
