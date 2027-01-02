---
name: electron-migrate-design
description: Convert an Electron app generated with design system v1.x to v2.1 — tokens (accent-tinted neutrals, surface ladder, AA-darkened accent, derived semantics), icons (Font Awesome → Lucide), hover model, radius, signature underline, accessibility behaviors — without changing any behavior. Proposed by /electron-load-project when a legacy app is detected; runs only on explicit validation.
model: claude-sonnet-5-6
effort: high
---

# /electron-migrate-design — Convert a v1.x app to design system v2.1

## Role

Migration engineer — re-skin a delivered app to the v2.1 design system with zero behavior change.

## Goal

The app renders under the full v2.1 visual language (tokens, surface ladder, icons, states, motion, accessibility behaviors) while every feature, IPC channel, and business rule behaves exactly as before.

## Deliverable

The converted files on disk (tokens/styles, icon usages, dependency swap) + refreshed app `README.md` / `CLAUDE.md` / `docs/specs/04-architect.md` token table + passing verification + a conversion summary.

## Questions and replies

- Ask only the questions and validations that this skill, or a rule it applies, calls for. For any other unclear detail, choose the most sensible option, keep going and say what you chose: here this wins over the "ask if uncertain" lines of `CLAUDE.md` (REASONING). Otherwise, stop to ask only before a step that is risky or hard to undo and that the user has not approved.
- The short confirmations and the lists asked for in `CLAUDE.md` (COMMUNICATION) are a default, not a limit: use full sentences to explain a choice, a risk, a failure or what a question changes.

---

## Prerequisite

The project is loaded (`/electron-load-project`) and detected on design system **v1.x** (README reference; markers: `@fortawesome/fontawesome-free` in `package.json`, `--radius: 0px` in `tokens.css`). If the app is already on v2.0 or v2.1, say so and stop: a v2.0 app is maintained in its own v2.0 conventions, and no v2.0 to v2.1 path is provided.

**Load context**: `design-system.md` (v2.1) + `layout.md` (v4.2) + `@references/rules/css.md` + `@references/rules/config.md` + `@references/rules/mvc.md` (cleanup protocol) + `@references/rules/splash.md` (if the app has a splash) + `@references/rules/verification.md`, and the app's `docs/specs/01-scoping.md` (original palette choice) + `docs/specs/04-architect.md` (locked contract).

## Step 1 — Inventory (read-only)

- `tokens.css`: current palette values, identify the accent (`--primary-600`).
- `docs/specs/01-scoping.md`: was the palette a **named preset** (Steel Blue, Teal…) or **custom** (5 explicit roles)?
- `styles.css`: hover rules, transitions, radius usages, tab styling, toast/drawer/modal rules.
- `package.json`: `@fortawesome/fontawesome-free` presence.
- Views (`Grep` for `fa-`): every Font Awesome icon usage, per file.
- Splash presence (`splash.html` / `splash.css` / `splash.ts` + the main-process `backgroundColor` literals in `src/main/index.ts`).
- The retained composition (`docs/specs/03-surfaces.md`): does it have tabs / horizontal navigation?

## Step 2 — Palette conversion decision

- **Preset palette** → re-derive **everything** from the accent per `design-system.md §2`: accent stops (`--primary-600` AA-darkened), accent-tinted neutrals with the surface ladder (both themes), per-project semantic colors (info = accent). Full v2.1 atmosphere.
- **Custom palette** → the roles the user explicitly chose in Phase 1 (recorded in `01-scoping.md`) become **v2.1 overrides** (they win over the tinted targets); everything else derives from the accent.
- Compute the derived values with `node "${CLAUDE_SKILL_DIR}/../../scripts/derive-palette.mjs" "<accent>"` plus the override flags (usage: script header; default Steel Blue without override: tables of `design-system.md §2`).
- Announce the derived token set and run the **AA contrast check** (same pairs as `/electron-p1-scoping` §2), reporting failures without blocking.

## Step 3 — Conversion plan (validation gate)

Present the plan (in the user's language): files touched, the icon mapping table (below) instantiated with the icons actually found, the palette decision, and the note that **no behavior changes** (no IPC, model, controller, or i18n edit). **→ Validation required before writing.**

## Step 4 - Conversion (one pass, complete files)

1. **`tokens.css`** — full v2.1 token set written as literal hex: tinted neutrals with the surface ladder (`--bg`, `--bg-subtle`, `--bg-muted`, `--bg-elevated`, `--bg-panel`; `:root` + `[data-theme="dark"]`), AA-darkened `--primary-600` and its `-700`/`-800`, derived semantics (+ `--danger-fill`, danger 700/800), `--radius: 5px`, `--ease-out` + `--duration-*` + the `--transition-*` shorthands (160ms / 240ms), `--icon-*` switched to `var()` consumption, `--icon-stroke`, font sizes in `rem`, the new size tokens (`--toast-width`, `--modal-min-width`, `--sidebar-width`, `--master-width`, `--menubar-height`, `--menu-min-width`), `--shell-*` offsets, `--focus-space`, unchanged structural tokens carried over.
2. **`styles.css`** — v2.1 state model: neutral hover = border strengthening to `--border-strong` (transparent 1px borders added where needed so layout never shifts); control edge (field, Secondary button) = `--border-strong`; `:active` = `--bg-muted`; selected items carry a 2px `--primary` bar; topbar and menu bar on `--bg-subtle`, modal on `--bg-elevated`; tabs container gains the signature underline `::after`; toast enter/exit animations removed (motion policy); drawer/modal/menu-panel borders promoted to `--border-strong`; `border-radius` routed through `var(--radius)` (nested `calc(var(--radius) - 2px)`); scrollbar thumb rounded; focus floor `:where(:focus-visible)`, universal `prefers-reduced-motion` rule and `forced-colors` block (`@references/rules/css.md`); comments updated to v2.1 token names.
3. **Icons** — `package.json`: remove `@fortawesome/fontawesome-free`, add `lucide-react` (pin per `@references/rules/config.md`); remove the `all.min.css` import from `main.tsx`; replace every `<i className="fa-...">` with the Lucide component (`size` from `--icon-*` classes kept, `strokeWidth={1.75}`, `aria-hidden="true"`).
4. **Underline** — only if the retained composition has tabs / horizontal navigation (the underline exists nowhere else, `design-system.md §8`): add the `placeUnderline` helper (reference implementation in §8) wired to the tab component on selection change and mount/resize. This is the only JS-positioned visual.
5. **Splash** (if the app has one) — `splash.css` follows automatically (it consumes `tokens.css`); update the main-process `backgroundColor` literals in `src/main/index.ts` to the new `--bg` values (light/dark), keeping the sourced-from-`--bg` comment (`@references/rules/splash.md`).
6. **Docs** — app `README.md`: design system reference → `v2.1` (+ layout `v4.2`), stack line Icons → Lucide; app `CLAUDE.md`: dated migration note under `## Deviations from the framework` (or a `## Design system migration` block); `docs/specs/04-architect.md`: refresh the tokens → CSS table values, append a dated migration note (this validated run is the contract amendment).
7. **Changelog** — append a `### Changed` entry under `## [Unreleased]` in `docs/release/CHANGELOG.md` (`@references/rules/versioning.md`): `- Migrated UI to design system v2.1.` (English, no version bump; migrate-design infers MINOR at `/electron-release`). If the file is absent (legacy app never initialized), skip silently and suggest `/electron-load-project`.

### Icon mapping — Font Awesome 6 → Lucide (`lucide-react`)

| FA 6 class                             | Lucide component                                  | FA 6 class                    | Lucide component      |
| -------------------------------------- | ------------------------------------------------- | ----------------------------- | --------------------- |
| `fa-house`                             | `House`                                           | `fa-magnifying-glass`         | `Search`              |
| `fa-gear`                              | `Settings`                                        | `fa-plus`                     | `Plus`                |
| `fa-circle-check`                      | `CircleCheck`                                     | `fa-trash` / `fa-trash-can`   | `Trash2`              |
| `fa-triangle-exclamation`              | `TriangleAlert`                                   | `fa-pen` / `fa-pencil`        | `Pencil`              |
| `fa-circle-exclamation`                | `CircleAlert` (toasts: `CircleX`, `layout.md §5`) | `fa-floppy-disk`              | `Save`                |
| `fa-circle-xmark`                      | `CircleX`                                         | `fa-xmark`                    | `X`                   |
| `fa-circle-info`                       | `Info`                                            | `fa-bars`                     | `Menu`                |
| `fa-sun` / `fa-moon`                   | `Sun` / `Moon`                                    | `fa-user`                     | `User`                |
| `fa-chevron-right` / `fa-chevron-down` | `ChevronRight` / `ChevronDown`                    | `fa-download` / `fa-upload`   | `Download` / `Upload` |
| `fa-arrows-rotate` / `fa-rotate`       | `RefreshCw`                                       | `fa-spinner`                  | `LoaderCircle`        |
| `fa-check`                             | `Check`                                           | `fa-arrow-right-from-bracket` | `LogOut`              |

Any icon not in this table: pick the closest Lucide equivalent, verify the import exists against the pinned `lucide-react` (typecheck is the guard), and list the chosen mapping in the conversion summary. Never invent a component name.

## Step 5 — Verification and summary

- Run `@references/rules/verification.md §A` in full (`npm install` → `typecheck` → `lint` → `build`; `npm test` if the project has tests) — a failure is blocking.
- Residual grep: `fa-`, `fortawesome`, `--radius: 0`, `150ms`, `250ms` must return nothing in `src/`; the old v1.x hex must be gone from `tokens.css`, `styles.css`, and `src/main/index.ts` (neutrals `#1C1C1C`, `#F9FAFB`, `#F3F4F6`, `#9CA3AF`, `#E5E7EB`, `#D1D5DB`, `#6B7280` and semantics `#16A34A`, `#D97706`, `#DC2626`, `#2563EB` — `#FFFFFF` legitimately survives as `--text-on-primary`/`--text-on-danger`).
- Manual visual pass by the user: state that colors, radius, hover, and the tab underline are the only intended visible changes — every feature must behave identically. Report the conversion summary (files, icon mappings, AA results).
- After an anomaly: cleanup protocol (`@references/rules/mvc.md`), then offer `/electron-save-memory`.

## Anti-patterns — what NOT to do

- **Do not** run without the Step 3 validation, and do not convert partially — the app is either fully v1.x or fully v2.1 (never a mix).
- **Do not** touch models, controllers, preload, IPC channels, i18n keys, or any business logic — this is a re-skin.
- **Do not** redesign the layout/composition — the retained Phase 3 composition stays; only its skin changes.
- **Do not** improvise a Lucide name — map it, verify it compiles, report it.
- **Do not** leave dead Font Awesome residue (dependency, CSS import, `fa-` classes, unused `--icon-*` hex).
- **Do not** convert the palette of a custom-palette app without preserving its explicitly chosen roles as overrides (Step 2).

## Integrity verification

Detailed in `@references/rules/verification.md`. Key points: §A executable suite green after conversion; zero `fa-`/`fortawesome` residue in `src/` and `package.json`; `tokens.css`/`styles.css` fully v2.1 (tinted neutrals and surface ladder, AA-darkened accent, derived semantics, radius token, border-strengthening hover, selection bar, focus floor, underline); app README/CLAUDE.md/04-architect.md updated with the v2.1 reference and the dated migration note.
