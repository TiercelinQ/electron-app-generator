---
name: electron-p3-surfaces
description: Phase 3 of the Electron app generation cycle — guided UI co-design based on the layout.md pattern catalog (navigation, content organization, forms, toast position, splash screen), tailored proposal, grouped detail questions, validated synthesis written to the layout spec before Phase 4.
model: sonnet
effort: medium
---

# /electron-p3-surfaces — Layout co-design

## Role
UI designer — map the validated features onto a layout co-defined with the user.

## Goal
Define the concrete layout (navigation, content organization, forms and actions, drawer/modal, toast position, recurring components), co-designed from the `layout.md` pattern catalog (§12), freely amendable by the user.

## Deliverable
`docs/specs/03-surfaces.md` (written in the user's language) + on-screen synthesis.

---

## 1. Analysis

**Phase banner (show first)** — before anything else, output the phase banner as plain Markdown in the user's language, **never inside a code block or fenced block**. Three blocks, each on its own line: (1) H2 heading: Phase 3/5 — Surfaces; (2) progress line: Scoping ✓ · Features ✓ · ▶ Surfaces · Architecture · Development; (3) intent in italics: Map the validated features onto the layout. See `## PIPELINE` in `CLAUDE.md`.

**Read `design-system.md` and `layout.md` first** (no longer auto-imported) — `layout.md` includes the **§12 composition pattern catalog** (P1 topbar + tabs — the default, P2 vertical sidebar, P3 menu bar, P4 master-detail).

Then read `docs/specs/01-scoping.md` (locked parameters: preferences, icon, libraries, Salesforce) and the features validated in Phase 2 (`docs/specs/02-featuring.md`). If one of them is not found, ask for the project folder path as free-form text; if it is still missing, say so and chain to the phase that writes it (`/electron-p1-scoping` or `/electron-p2-featuring`). Never assume their content. From the features, derive the signals that drive the co-design: number of top-level views, flat or grouped hierarchy, dominant entities, list/detail needs, command density, form volume. These signals choose the recommended option of every question below; never ask what the features already answer.

## 2. Structuring questionnaire — questions via `AskUserQuestion`

Adaptive. **Cap: 2 `AskUserQuestion` calls before the proposal** — one call is usually enough (group the open axes into a single call of ≤ 4 questions). Ask only the axes the features leave open; derive the others silently. For each question, mark the option you recommend with `(recommended)`, chosen from the validated feature context, and **justify it in one line** against the features. Ask with `AskUserQuestion` (clickable options, ≤ 4 options each, **Other** for a composition the user defines). Ask in the user's language:

1. **Main navigation** — options drawn from the `layout.md` §12 catalog, the recommended one first:
   A. Topbar + tabs (P1) — 2-5 top-level views of comparable weight
   B. Vertical sidebar (P2) — more than 5 views, grouped sections, or long labels
   C. Menu bar (P3) — many commands for few views (document/action-oriented app)
   D. Master-detail (P4) — one dominant entity listed and inspected item by item
   **Other** — a composition the user describes.

   If P3 or P4 is retained, ask which navigation goes with it (`layout.md §12`): the menu bar composes with `Topbar + tabs (P1)` or `Vertical sidebar (P2)` (`None` only for a single view); master-detail sits inside the content area of `P1`, `P2` or `P3`.

2. **Content organization** — how the retained navigation is filled:
   A. One view per feature
   B. Sections grouping several features
   C. Master-detail inside the content area (list + detail, `layout.md §12` P4)

3. **Form location** - where creation/editing happens:
   A. Modal over the current view (`layout.md §8`)
   B. Dedicated view / section
   C. Inline in the list

4. **Action placement** - where the actions sit:
   A. Per row
   B. In the section header
   C. In the detail pane

5. **Recurring components** - only if the features leave it open (table vs cards, density, pagination beyond ~50 rows). Otherwise derive them from the features without asking.

## 3. Tailored proposal

Compose the proposal from the retained pattern + the answers, adjusted to the validated features, and state explicitly that the user may amend any part of it or define a different composition. Produce (in the user's language) from the template between the two markers; do not output the markers:

<!-- proposal start -->

## Proposed layout — [APP_NAME]

**Structure**
[Zones of the retained pattern — e.g. topbar + tabs / sidebar + content / menu bar / master + detail — plus main content and statusbar]

**Navigation**
| [Tab / Section / Menu] | Content |
| --- | ------- |
| …   | …       |

**Recurring components**
- [Table / Form / Tree / Charts — depending on the features]

<!-- proposal end -->

A component that needs a library not listed in `01-scoping.md` (charts, `layout.md §8`): propose it with `AskUserQuestion`; on acceptance record it in `docs/specs/01-scoping.md`, otherwise drop the component.

> If the Salesforce CLI integration is on (Phase 1), present the **Org Manager** surface as a baseline: a view listing the orgs (connected/disconnected state, default org marked) with add / remove / reconnect / set-default / refresh actions, typically its own tab. Confirm its placement in the layout. See @rules/sf-cli.md.

## 4. Detail questions — questions via `AskUserQuestion`

Conditioned on the retained pattern. Same rules as above: recommended option marked, clickable options, ≤ 4 options each, **Other** for the rest, split into ≤ 4-question calls. Ask in the user's language, showing only the questions the retained pattern and the feature context make relevant:

A few choices to confirm:

**Tab position** (only if P1, topbar + tabs), in the topbar:
   A. Centered (default, `layout.md §3`)
   B. After the logo and name (left-aligned)

**Sidebar behavior** (only if P2, vertical sidebar):
   A. Always expanded (`--sidebar-width`)
   B. Collapsible - icons only when collapsed (`layout.md §10`)

**Secondary panel**:
   A. Drawer (persistent side panel)
   B. Modal (overlay window)
   C. Both
   D. None

**Drawer width** (only if there is a drawer):
   A. Default, `--drawer-width` (`design-system.md`)
   B. Fixed custom - specify the value
   C. Dynamic (adapts to content)

**Modal size** (only if there is a modal, forms in a modal included):
   A. Dynamic (default: adapts to content, at least `--modal-min-width`)
   B. Fixed - specify width × height, the width at least `--modal-min-width`

**Modal layout** (same condition):
   A. Header + main content + footer
   B. Header + 2 columns (main content) + footer
   C. Header + main content (no footer)
   D. Help me choose

**Toast position** (`layout.md §5`, always asked): the options are the first 4 positions of its table, in table order, the default first and recommended; **Other** covers the remaining ones.

If the project clearly needs no drawer or modal, skip the drawer and modal questions and note the absence of a secondary panel. With P4 (master-detail) the detail pane usually replaces the drawer - confirm rather than assume. The toast choice sets `TOAST_POSITION` (`src/shared/config.ts`). The `toast position` and sidebar state are persisted preferences only if preferences were enabled in Phase 1.

If the user picks **Help me choose** for the modal layout, ask with `AskUserQuestion`:

a. Main purpose of the modal: `Create or edit` · `Confirm an action` · `Read details`
b. Actions to perform from this modal: `Yes` · `No`
c. Content: `Single block` · `Several sections`

Based on the answers, propose 2 suited layouts with a justified recommendation, then confirm before the synthesis.

**Splash screen** (`AskUserQuestion`): `Yes` (recommended) · `No`. A frameless splash window shown at launch until the main window is ready, following the design system (flat, palette, dark mode). See @rules/splash.md.
- **If `Yes` and no application icon was defined in Phase 1**: ask, as free-form text, for an **optional** `.ico` path to show on the splash - "Icon to display on the splash? (`.ico` path, or leave empty for text-only)". If the file is not found or is not a `.ico`, ask again. A provided file is saved as `resources/icon.ico`, becomes the app icon everywhere and is recorded in `docs/specs/01-scoping.md`; empty → text-only splash (app name). If the Phase 1 icon is already set, the splash reuses it (no extra question).

## 5. Synthesis

Produce the complete synthesis of the validated layout (in the user's language): the retained composition pattern (`layout.md §12` name, P1/P2/P3/P4, or "user-defined") and the amendments made to it, structure, navigation, content organization, forms and actions, secondary panel, recurring components, toast position, splash screen on/off + icon source, the detail answers (tab position or sidebar behavior, drawer width, modal size and layout) and the default keyboard shortcuts (`layout.md §9`), which the user may change.

**→ Explicit validation required before Phase 4.** Ask with `AskUserQuestion`: `Validate` (recommended) · `Adjust`. On `Adjust`, collect the change as free text, update the synthesis, and ask again.

## 6. Write the spec

If `docs/specs/03-surfaces.md` already exists, ask before overwriting it.

Once validated, write the synthesis to `docs/specs/03-surfaces.md` (in the user's language).

→ Chain to `/electron-p4-architect` after validation.
