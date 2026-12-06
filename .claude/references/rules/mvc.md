# MVC rules — Electron

## MVC → Electron process mapping

| Layer      | Location                     | Content                                  |
| ---------- | ---------------------------- | ---------------------------------------- |
| Model      | `src/main/models/`           | Business logic, data access              |
| Controller | `src/main/controllers/` + `src/preload/` | IPC bridge main ↔ renderer  |
| View       | `src/renderer/src/views/`    | React components, DOM/CSS only           |

## Responsibilities

### Models — `src/main/models/`
- Pure Node.js + TypeScript. Classes or modules per entity.
- Raise named business errors (`models/errors.ts`).
- **Forbidden**: any Electron UI API (`BrowserWindow`, `dialog`, `ipcMain`…). Tolerated: `app.getPath()` for data paths.
- **Forbidden**: any import from `controllers/`, `preload/`, or `renderer/`.

### Controllers — `src/main/controllers/`
- One file per entity: `[entity].controller.ts`.
- Register the `ipcMain.handle(channel, …)` handlers.
- Validate every IPC input (type, bounds, format) before calling the Model — see `@references/rules/security.md`.
- Intercept business errors and return a structured result (see `@references/rules/errors.md`). **Never propagate a raw exception across the IPC.**
- **Forbidden**: business logic, direct data access, UI construction.

### Preload — `src/preload/index.ts`
- Expose a minimal typed API via `contextBridge.exposeInMainWorld("api", …)`.
- Each method = one `ipcRenderer.invoke(channel, payload)`. Zero logic.
- The API type is declared in `src/shared/types.ts` (interface `WindowApi`) and referenced by the renderer (`window.api`).

### Views — `src/renderer/src/views/`
- Functional React components + hooks. One file per entity: `[Entity]View.tsx`.
- No business logic. No Node/Electron access — only `window.api`.
- Show errors via `ToastManager` (never business error handling).
- `views/layout/`: structural components (Topbar, Statusbar, Drawer, Modal).

## Unidirectional imports

```
renderer (views) ──window.api──▶ preload ──ipcRenderer──▶ controllers ──▶ models
                                                              │
shared/ (types, config, ipc-channels) ◀───────────────────────┴── importable by all layers
```

- `shared/` contains only types, constants, and channel names — zero logic, zero dependency.
- IPC channel names are centralized in `src/shared/ipc-channels.ts` — zero hardcoded channel string anywhere else.
- One entity = one model + one controller + one view. Shared constants in `src/shared/config.ts`.

## Generated reference tree

```
my-app/
├── package.json
├── electron.vite.config.ts
├── tsconfig.json · tsconfig.node.json · tsconfig.web.json
├── eslint.config.mjs · .prettierrc
├── .gitignore                      # repo hygiene (plan task T1) - @references/rules/config.md
├── electron-builder.yml            # if packaging (Phase 1) — @references/rules/config.md
├── README.md
├── docs/
│   └── specs/                      # generation specs (user's language): 01-scoping … 04-architect
├── resources/                      # .ico icon, packaging assets
├── scripts/
│   └── ensure-electron.cjs         # postinstall — Electron binary reliability
├── src/
│   ├── shared/
│   │   ├── config.ts               # application constants
│   │   ├── types.ts                # DTOs + WindowApi interface
│   │   └── ipc-channels.ts         # centralized channel names
│   ├── main/
│   │   ├── index.ts                # main entry, BrowserWindow, security
│   │   ├── logger.ts               # electron-log setup — @references/rules/logging.md
│   │   ├── models/
│   │   │   ├── errors.ts           # named business errors
│   │   │   ├── db.ts               # single DB access point (if DB ≠ none) — @references/rules/db.md
│   │   │   ├── migrations.ts       # versioned migrations (if DB ≠ none) — @references/rules/db.md
│   │   │   ├── sf-cli.ts           # sf runner + typed helpers (if Salesforce CLI) — @references/rules/sf-cli.md
│   │   │   ├── preferences.model.ts
│   │   │   └── [entity].model.ts
│   │   └── controllers/
│   │       ├── index.ts            # registerAllControllers()
│   │       ├── org.controller.ts   # Org Manager handlers, sf:org:* channels (if Salesforce CLI) — @references/rules/sf-cli.md
│   │       └── [entity].controller.ts
│   ├── preload/
│   │   └── index.ts                # contextBridge
│   └── renderer/
│       ├── index.html              # CSP meta included
│       ├── splash.html             # splash markup (if splash enabled — @references/rules/splash.md)
│       └── src/
│           ├── main.tsx            # React entry
│           ├── splash.ts           # splash theme bootstrap (if splash enabled) — @references/rules/splash.md
│           ├── App.tsx             # shell: topbar, content, statusbar (default pattern — components follow the retained composition, layout.md §12)
│           ├── views/
│           │   ├── layout/         # Topbar.tsx, Statusbar.tsx, Drawer.tsx, Modal.tsx (default pattern — components follow the retained composition, layout.md §12)
│           │   ├── ToastManager.tsx
│           │   ├── OrgView.tsx     # Org Manager UI (if Salesforce CLI) — @references/rules/sf-cli.md
│           │   └── [Entity]View.tsx
│           ├── hooks/              # shared hooks (useTheme, useToast…; useSortableTable.ts if a view shows a data table, layout.md §8)
│           ├── utils/helpers.ts    # pure functions (formatting, validation)
│           ├── i18n/               # index.ts, fr.json, en.json
│           └── styles/
│               ├── tokens.css      # all tokens, :root + [data-theme="dark"]
│               ├── styles.css      # rules consuming var(--token)
│               └── splash.css      # splash rules, consumes tokens (if splash enabled) — @references/rules/splash.md
```

`utils/helpers.ts`: pure functions only (date/number formatting, validation). Forbidden: business logic, data access, Electron/React imports.

`hooks/useSortableTable.ts` (in the contract as soon as one view shows a data table, delivered by the first feature task that needs it): the single sort implementation of every data table (`layout.md` §8). Signature: `useSortableTable<T>(rows: T[], columns: SortColumn<T>[]): { sortedRows: T[]; headerProps: (key: string) => { onClick: () => void; className: string; "aria-sort"?: "ascending" | "descending" } }`, with `SortColumn<T> = { key: string; type: "text" | "number" | "date"; value: (row: T) => string | number | Date }`. State: the active column and its direction, unsorted on first render; a click on the active column reverses the order, a click on another column sorts it ascending. `text` compares with `Intl.Collator(<current locale>, { numeric: true })` so digits inside text sort numerically; `number` and `date` compare by value. `headerProps` returns `className: "is-sortable"` and, on the active column only, `aria-sort`; the view renders the Lucide `ChevronUp` / `ChevronDown` indicator from it. The actions column is not declared in `columns`, so it gets no sort props. A view never re-implements sorting.

## Main entry init order

`src/main/index.ts` follows this strict order: `setupLogging()` (first, `@references/rules/logging.md`) → global `process.on("uncaughtException")` handler (log, synchronous cleanup, generic `dialog.showErrorBox`, `app.exit(1)`: `@references/rules/errors.md`) → `app.whenReady()` → `runMigrations()` (if DB, before any window) → frameless splash window shown (if splash enabled) → main `BrowserWindow` created with `show: false`, `center: true` (centered on the primary display at launch; a saved position from the persisted-position preference, when enabled, takes precedence over centering) and locked `webPreferences` → `registerAllControllers()` → renderer loaded → on `ready-to-show`: dismiss the splash after `SPLASH_MIN_DURATION_MS`, then `mainWindow.show()`. See `@references/rules/splash.md` and `@references/rules/security.md`.

## Delivery order

Phase 5 delivers the tree above through the creation plan, not by layer: T1 foundations, T2 application core, one task per option (Salesforce CLI, splash screen), then one task per feature end to end (model, controller + channels + preload + `WindowApi`, view + hook + styles, tests). Order, work-order anatomy and the place of each conditional file: `@references/rules/plan.md` § 5. Files are written directly to disk, complete and self-contained; tasks chain without confirmation.

## Anti-patterns — what NOT to do (MVC / IPC)

- **Do not** expose `ipcRenderer` raw, `require`, or any Node object through the preload `contextBridge`. Expose only named functions, one per declared channel.
- **Do not** put business logic in a controller or a view. Controllers validate + dispatch; views render. Logic lives in models.
- **Do not** access Node/Electron from the renderer — only `window.api`.
- **Do not** hardcode an IPC channel string outside `src/shared/ipc-channels.ts`.
- **Do not** import `controllers/`, `preload/`, or `renderer/` from a model. Models are framework-free Node.
- **Do not** propagate a raw exception across the IPC — return a structured `IpcResult<T>` (`@references/rules/errors.md`).
- **Do not** spread one entity across more files than `model + controller + view`. If it grows, that is a contract change → declare the deviation (Phase 4 protocol).
- **Do not** put a shared constant in only one layer — promote it to `src/shared/config.ts`.

## Post-delivery adjustments

Requested by the user after execution. Isolated fix on the affected file + its direct dependencies. Deliver the complete fixed file.

## Anomaly resolution — cleanup protocol

When an anomaly requires several attempts before being resolved, as soon as the definitive solution is identified and delivered, produce a mandatory cleanup report:

```
Anomaly resolved. Elements to remove from the previous attempts:

File [name]:
- [line / block / import / IPC channel / className / CSS rule to delete]
- ...
```

- List only the elements added during the failed attempts that are no longer needed.
- Cover all affected files: TS/TSX, CSS, shared, configs.
- Deliver the complete cleaned files if the user confirms.
- Then offer: "Do you want to remember this point? `/electron-save-memory`"

## Deletions

Total deletion across all files: code, imports, IPC channels (declaration + handler + preload + calls), types, classNames, CSS rules, i18n keys. Forbidden: commented-out code, empty implementations, residue. Deliver the complete modified files.

## Integrity verification

Detailed in `@references/rules/verification.md`. Key points: MVC responsibilities respected (zero business logic in view/controller, zero UI in model); unidirectional imports (`renderer → preload → controllers → models`, `shared/` importable by all); IPC channels consistent end-to-end (`ipc-channels.ts` ↔ handlers ↔ preload ↔ renderer calls) and `WindowApi` aligned; architectural contract (`docs/specs/04-architect.md`) respected. Run silently after every sub-task; cross-file checks at the end of the plan.
