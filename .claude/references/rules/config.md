# Config, dependencies, i18n, logging, packaging rules

## `src/shared/config.ts` structure

Mandatory minimum structure in every project:

```ts
// Application
export const APP_NAME = "AppName";
export const APP_VERSION = "1.0.0";

// Database (if applicable) — relative to app.getPath("userData")
export const DB_FILENAME = "app_name.db";
export const DB_SCHEMA_VERSION = 1;      // if DB ≠ none — target schema version, == max(MIGRATIONS) — @references/rules/db.md

// Preferences (if applicable)
export const PREFERENCES_FILENAME = "preferences.json";

// Internationalization (if enabled)
export const DEFAULT_LOCALE = "fr";
export const SUPPORTED_LOCALES = ["fr", "en"] as const;

// Window
export const WINDOW_MIN_WIDTH = 1024;
export const WINDOW_MIN_HEIGHT = 768;
export const WINDOW_DEFAULT_WIDTH = 1280;
export const WINDOW_DEFAULT_HEIGHT = 800;

// Toast position — layout.md §5 (Phase 3 choice, persisted preference)
export const TOAST_POSITION = "top-right";

// Logging — @references/rules/logging.md
export const LOG_LEVEL = "info";
export const LOG_MAX_BYTES = 1_000_000; // 1 MB, electron-log file rotation

// Splash (if enabled in Phase 3) — minimum on-screen time before dismissal — @references/rules/splash.md
export const SPLASH_MIN_DURATION_MS = 1200;
```

- Any constant reused in more than one file goes into `shared/config.ts`.
- Absolute paths (userData) are resolved **in the main only** (`app.getPath`) — never in `shared/` or the renderer.
- Zero color in `config.ts` — colors (icons included) live in `tokens.css` (difference vs the Python generator).

## IPC channels — `src/shared/ipc-channels.ts`

```ts
export const IPC = {
  PREF_GET: "pref:get",
  PREF_SET: "pref:set",
  RECORD_LIST: "record:list",
  RECORD_SAVE: "record:save",
  // if Salesforce CLI (Phase 1) — @references/rules/sf-cli.md
  SF_ORG_LIST: "sf:org:list",
  SF_ORG_LOGIN: "sf:org:login",
  SF_ORG_LOGOUT: "sf:org:logout",
  SF_ORG_RECONNECT: "sf:org:reconnect",
  SF_ORG_SET_DEFAULT: "sf:org:setDefault",
} as const;
```

Convention: `entity:action`. Zero hardcoded channel string outside this file. The `sf` binary path, when overridden, is a **non-secret `sfPath` key in `preferences.json`** (`preferences.model.ts`), not a `config.ts` constant — see `@references/rules/sf-cli.md`.

## `package.json` — mandatory scripts

```json
{
  "scripts": {
    "postinstall": "node scripts/ensure-electron.cjs",
    "dev": "electron-vite dev",
    "build": "electron-vite build",
    "lint": "eslint .",
    "format": "prettier --write .",
    "typecheck": "tsc --noEmit -p tsconfig.node.json && tsc --noEmit -p tsconfig.web.json",
    "dist": "electron-vite build && electron-builder --win"
  }
}
```

- `postinstall` **mandatory** in every project — see the "Postinstall — Electron binary reliability" section.
- If `better-sqlite3` (native module): chain `electron-builder install-app-deps` after the reliability script → `"postinstall": "node scripts/ensure-electron.cjs && electron-builder install-app-deps"`.

## Dependency versioning

`package.json`: caret versions (`^`), pinned to the minor version validated in Phase 1. `package-lock.json` committed.

```json
"dependencies":    { "better-sqlite3": "^12.0.0", "i18next": "^26.0.0", "react-i18next": "^17.0.0",
                     "react": "^19.0.0", "react-dom": "^19.0.0", "electron-log": "^5.4.0",
                     "lucide-react": "^1.24.0" },
"devDependencies": { "electron": "^42.0.0", "electron-vite": "^5.0.0", "electron-builder": "^26.0.0",
                     "typescript": "^6.0.0", "vite": "^7.0.0", "@vitejs/plugin-react": "^5.2.0",
                     "typescript-eslint": "^8.0.0", "eslint-plugin-react": "^7.37.5",
                     "eslint-plugin-react-hooks": "^7.0.0", "eslint": "^9.39.0", "prettier": "^3.8.0" }
```

Versioning notes:
- `lucide-react`: the icon library (`design-system.md §10`) — icons are **named React component imports** (tree-shaken; no global CSS import, no font). `^1.24.0` verified 2026-07-16 (ISC license); re-confirm at generation (`npm view lucide-react version`). Icon names drift slightly across releases: verify each imported name exists in the pinned version (the import fails typecheck otherwise — that is the guard).
- `electron-vite ^5.0.0`: peer dep `vite@"^5.0.0 || ^6.0.0 || ^7.0.0"` — **Vite 8 not supported** by the current stable (verified 2026-06: `vite` latest is 8.x, but `electron-vite@5.0.0` — the latest stable, 6.x is beta-only — still caps at vite 7). Stay on `vite ^7.0.0`. Note: a newer `vite` major being out does *not* mean it is usable here — what matters is electron-vite's peer range. Pair with `@vitejs/plugin-react ^5.2.0` (peer `vite ^4 → ^8`). **Do not** bump `@vitejs/plugin-react` to 6.x — that line requires `vite ^8` and is incompatible with vite 7 / electron-vite 5.
- `eslint-plugin-react-hooks`: its major line moves fast and tracks the React tooling (the 5.x line shipped, later majors followed) — **do not assume a specific major from memory**. Pin the current stable confirmed at generation (`npm view eslint-plugin-react-hooks version`) and check it supports the flat config and React 19.
- `eslint-plugin-react`: latest stable `7.37.5`. **It is what caps the ESLint major** — its peer is `eslint "^3 || … || ^9.7"`, so ESLint 10 does not resolve alongside it (`npm install` fails with `ERESOLVE`). Verified 2026-08-10 on a real CI. Re-check at generation (`npm view eslint-plugin-react peerDependencies`): the day that range covers `^10`, ESLint can move up.
- `typescript ^6.0.0`: `moduleResolution: classic` removed (electron-vite uses `bundler` → no impact) and `esModuleInterop: false` forbidden (already true by default) — both fine here. **The binding constraint is `typescript-eslint`'s TypeScript peer range (`>=4.8.4 <6.1.0` for v8, see below): pin TypeScript inside it.** TS **6.0.x shipped stable** and is supported; the registry `latest` is now **7.x** (native/Go-port line), which typescript-eslint 8 does **not** support — so pin `^6.0.0`, not `latest` / `^7`, until a typescript-eslint major widens the range. Re-verify at generation (`npm view typescript dist-tags`, `npm view typescript-eslint peerDependencies`) — the numbers move.
- `eslint ^9.39.0`: flat config mandatory (`eslint.config.mjs` — already the format used). Requires Node ≥ 20.19. **Not `^10`**, despite ESLint 10 being the registry `latest` and `typescript-eslint ^8` accepting it (peer `^8.57.0 || ^9.0.0 || ^10.0.0`): `eslint-plugin-react` blocks it, see above. `eslint-plugin-react-hooks ^7.1.1` already accepts ESLint 10, so the react plugin is the sole holdout. Re-verify at generation.
- `typescript-eslint ^8.0.0`: unified package for flat config — replaces the old separate `@typescript-eslint/eslint-plugin` + `@typescript-eslint/parser`. TypeScript peer dep: `>=4.8.4 <6.1.0`.
- `better-sqlite3`: native module - recompiled for Electron via `electron-builder install-app-deps` chained after `ensure-electron.cjs` in `postinstall` (see the dedicated section). To include in the install instructions if SQLite is selected. Versioned migrations: see `@references/rules/db.md`.
- **Salesforce CLI (if Phase 1 = Yes)** — add to `dependencies`: `cross-spawn ^7.0.6`; to `devDependencies`: `@types/cross-spawn ^6.0.6`. `electron-vite` bundles `cross-spawn` into the main bundle automatically; `esModuleInterop` is already on. No other runtime dependency (no `jsforce`/`@salesforce/core` — the `sf` CLI covers the v1 use cases). Detail: `@references/rules/sf-cli.md`.
- **Tests (if enabled in Phase 1)** — add to `devDependencies`: `vitest ^4.1.0`, `@testing-library/react ^16.3.0`, `@testing-library/jest-dom`, `jsdom ^29.0.0`, plus the `"test": "vitest run"` script. Detail: `@references/rules/tests.md`.
- **`electron-log ^5.4.0`**: mandatory in every project (file logging) — see `@references/rules/logging.md`.

> **Version maintenance**: this table and these notes reflect the state validated at the time of writing and **age quickly** — treat every version number **and every version-history claim** above as *indicative*, not authoritative. Before pinning in a new project, re-confirm the current **minor and major** versions and the breaking-change / peer-range notes (`npm outdated`, `npm view <pkg> dist-tags`, the release notes). The caret rule and the structure stay; the numbers and notes are refreshed per project in Phase 1.

## Postinstall — Electron binary reliability

Electron ships an `install.js` that downloads the binary (`electron.exe` on Windows, `Electron` on macOS/Linux), extracts it into `node_modules/electron/dist/` and writes `node_modules/electron/path.txt`. It is **not run automatically**, and when it does run it **fails silently** in several real cases:
- **Electron >= 42 declares no `postinstall` script at all** (41 still did — check with `npm view electron@<v> scripts`). npm therefore never invokes `install.js`, and a clean `npm install` / `npm ci` leaves **no binary whatsoever**. This is not an edge case: it is the nominal path on every fresh clone and every CI run. Confirmed on a real CI the 2026-08-10 (`cicd/CICD-ELECTRON.md §9.2`).
- **`ELECTRON_RUN_AS_NODE=1` in the environment** (set by Electron-based shells/IDEs — VS Code, Cursor — on their child node processes). Under this flag Electron's `install.js` no-ops the download: exit 0, **no zip cached**, no binary. This is the most common cause inside an editor terminal and the one a cache-only fallback cannot fix (nothing to restore).
- Antivirus (Windows Defender chief among them) blocks `node.exe` writing `electron.exe` during extraction.
- Permission or lock on `node_modules/electron/dist/`.
- Network interruption during the download (incomplete zip in cache).

Symptoms: `Error: Electron uninstall` when launching `electron-vite dev` or any other wrapper; or, on a clean install with Electron >= 42, the postinstall guard itself exiting 1 on a missing binary. Electron's `install.js` does not propagate the error — so `npm install` returns success.

**Mandatory solution**: every generated project includes `scripts/ensure-electron.cjs` below + the matching `postinstall` hook in `package.json`. Since Electron >= 42 the script is not a mere safety net: it is **the** component that installs the binary. It:
- No-op if `path.txt` and the binary are already present.
- Else: run Electron's own `install.js` with a **cleaned environment** (`ELECTRON_RUN_AS_NODE` deleted) so the download actually runs, then re-check. Unconditional — never gate this on `ELECTRON_RUN_AS_NODE` being set, or a clean install under Electron >= 42 never downloads anything.
- Else: looks for the zip in the local Electron cache (`%LOCALAPPDATA%\electron\Cache` / `~/Library/Caches/electron` / `~/.cache/electron`), extracts it into `node_modules/electron/dist/`, writes `path.txt`.
- Otherwise: explicit error message with probable cause and action to take.

Dependencies: Node std lib + `extract-zip` (transitive dependency of `@electron/get`, therefore already in `node_modules` after installing Electron). No direct dependency to add to `package.json`.

Covers Windows, macOS, and Linux (x64 and arm64).

### File `scripts/ensure-electron.cjs`

```js
#!/usr/bin/env node
// scripts/ensure-electron.cjs
// Filet de sécurité pour le postinstall d'electron.
// Si l'extraction du binaire a échoué silencieusement (antivirus, permission,
// téléchargement interrompu), on récupère depuis le cache local. Sans cela :
// "Error: Electron uninstall" au lancement de electron-vite.

const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { execFileSync } = require("node:child_process");

const ELECTRON_DIR = path.join(__dirname, "..", "node_modules", "electron");
const DIST_DIR = path.join(ELECTRON_DIR, "dist");
const PATH_TXT = path.join(ELECTRON_DIR, "path.txt");

function relExecPath() {
  switch (process.platform) {
    case "win32":
      return "electron.exe";
    case "darwin":
      return "Electron.app/Contents/MacOS/Electron";
    default:
      return "electron";
  }
}

function cacheDir() {
  if (process.env.ELECTRON_CACHE) return process.env.ELECTRON_CACHE;
  switch (process.platform) {
    case "win32":
      return path.join(
        process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local"),
        "electron",
        "Cache"
      );
    case "darwin":
      return path.join(os.homedir(), "Library", "Caches", "electron");
    default:
      return path.join(
        process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache"),
        "electron"
      );
  }
}

function isInstalled() {
  return (
    fs.existsSync(PATH_TXT) &&
    fs.existsSync(path.join(DIST_DIR, relExecPath()))
  );
}

// Electron >= 42 ne déclare plus de script "postinstall" : npm ne lance donc
// jamais install.js et une installation propre ne contient aucun binaire.
// L'installeur est appelé ici.
//
// Il est appelé avec un environnement nettoyé car, dans un shell lancé par une
// app Electron (VS Code, Cursor…), ELECTRON_RUN_AS_NODE=1 est hérité par les
// process node enfants, et sous ce flag install.js avale le téléchargement
// (sortie 0, aucun zip mis en cache).
function runOfficialInstaller() {
  const installer = path.join(ELECTRON_DIR, "install.js");
  if (!fs.existsSync(installer)) return;
  const env = { ...process.env };
  delete env.ELECTRON_RUN_AS_NODE;
  try {
    execFileSync(process.execPath, [installer], { stdio: "inherit", env });
  } catch {
    // install.js n'échoue pas en sortie non nulle : on vérifie via isInstalled().
  }
}

function findCachedZip(version) {
  const dir = cacheDir();
  if (!fs.existsSync(dir)) return null;
  const zipName = `electron-v${version}-${process.platform}-${process.arch}.zip`;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const candidate = path.join(dir, entry.name, zipName);
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

async function main() {
  if (isInstalled()) return;

  if (!fs.existsSync(ELECTRON_DIR)) {
    console.error(
      "[ensure-electron] Package 'electron' absent — lancer 'npm install' d'abord."
    );
    process.exit(1);
  }

  // 1) Lancer le téléchargement officiel.
  runOfficialInstaller();
  if (isInstalled()) {
    console.log("[ensure-electron] Binaire téléchargé par l'installeur officiel.");
    return;
  }

  const { version } = JSON.parse(
    fs.readFileSync(path.join(ELECTRON_DIR, "package.json"), "utf8")
  );

  // 2) Sinon, restaurer depuis le cache local (extraction échouée).
  const zipPath = findCachedZip(version);
  if (!zipPath) {
    console.error(
      "[ensure-electron] Binaire Electron absent et zip introuvable dans le cache."
    );
    console.error(`[ensure-electron] Cache attendu : ${cacheDir()}`);
    console.error(
      `[ensure-electron] Fichier recherché : electron-v${version}-${process.platform}-${process.arch}.zip`
    );
    console.error(
      "[ensure-electron] Cause probable : téléchargement bloqué (réseau, proxy, antivirus)."
    );
    console.error(
      "[ensure-electron] Action : vérifier la connexion, exclure node_modules et le cache de l'antivirus, puis réinstaller."
    );
    process.exit(1);
  }

  // Electron >= 42 a renommé l'extracteur embarqué (extract-zip ->
  // @electron-internal/extract-zip). On essaie les deux noms.
  let extract;
  for (const name of ["@electron-internal/extract-zip", "extract-zip"]) {
    try {
      const mod = require(name);
      extract = mod.default || mod;
      break;
    } catch {
      /* try next name */
    }
  }
  if (!extract) {
    console.error(
      "[ensure-electron] Module d'extraction introuvable (@electron-internal/extract-zip ou extract-zip) — dépendance transitive d'electron manquante."
    );
    process.exit(1);
  }

  fs.mkdirSync(DIST_DIR, { recursive: true });
  try {
    await extract(zipPath, { dir: DIST_DIR });
  } catch (err) {
    console.error(`[ensure-electron] Extraction échouée : ${err.message}`);
    console.error(
      "[ensure-electron] Cause probable : antivirus bloque l'écriture du binaire par node.exe."
    );
    console.error(
      "[ensure-electron] Action : exclure node_modules et le cache Electron de l'antivirus, puis relancer 'npm run postinstall'."
    );
    process.exit(1);
  }

  fs.writeFileSync(PATH_TXT, relExecPath(), { encoding: "ascii" });
  console.log(`[ensure-electron] Binaire restauré depuis : ${zipPath}`);
}

main().catch((err) => {
  console.error(`[ensure-electron] Erreur inattendue : ${err.message}`);
  process.exit(1);
});
```

## TypeScript

- `strict: true` in all tsconfig. `noUnusedLocals`, `noUnusedParameters` enabled.
- Three configs (electron-vite model): `tsconfig.node.json` (main + preload), `tsconfig.web.json` (renderer), `tsconfig.json` (references).
- `any` forbidden unless justified with a comment. Incoming IPC payloads are `unknown` then validated.
- TSDoc on exported classes and public methods.

## Internationalization (if enabled in Phase 1)

- `i18next` + `react-i18next`, JSON resources: `src/renderer/src/i18n/fr.json` and `en.json`.
- All visible strings go through `t("key")` in the views (`useTranslation`).
- Dotted-notation keys per entity: `record.saved`, `nav.settings`.
- Language loaded at startup from preferences (via IPC), FR by default.
- Language change: hot via `i18n.changeLanguage()` (no restart — advantage vs QTranslator), persisted in preferences.
- Zero visible hardcoded string in views, controllers, or models. If i18n not enabled: centralized FR strings in `src/renderer/src/i18n/fr.json` anyway (future toggle at zero cost) - exception: a `LABELS` object in `shared/config.ts` when the solution design (`docs/specs/05-solution-design.md` § 1, app conventions) records that choice for an app with few visible strings.

## Logging

Summary — full detail in `@references/rules/logging.md`.

- `electron-log ^5.4.0` (mandatory dependency) + `src/main/logger.ts` (`setupLogging()`, called first in `src/main/index.ts`).
- File transport: `app.getPath("userData")/logs/main.log`, capped at `LOG_MAX_BYTES`, level `LOG_LEVEL` (`debug` if env var `[APP_NAME]_DEBUG=1`).
- Zero `console.log` in delivered code — only `log.*`.

## Windows packaging (`.exe`)

Tool: **electron-builder**. `electron-builder.yml` file at the root:

```yaml
appId: com.[user].[appname]
productName: AppName
directories:
  output: release
files:
  - out/**
win:
  target: [nsis, portable]
  icon: resources/icon.ico
nsis:
  oneClick: false
  allowToChangeInstallationDirectory: true
```

Command: `npm run dist`. **Opt-in in Phase 1** - if packaging = `Yes`, plan task T1 delivers the commented `electron-builder.yml` and the README carries the `dist` instructions (also available later on explicit request).

### Application icon

- File: `resources/icon.ico`, multi-resolution (16→256px, 256 mandatory).
- Window (dev/taskbar): BrowserWindow `icon` option → `join(__dirname, "../../resources/icon.ico")`.
- Executable: `win.icon` in `electron-builder.yml` (already present).
- If the user provides no icon in Phase 1: default Electron icon, noted in the generated README.
- **Splash icon (if the splash screen is on, Phase 3)**: the splash reuses this `resources/icon.ico`. If no icon was set in Phase 1 and the user provides a splash icon path in Phase 3, save it as `resources/icon.ico` — it then serves the window/taskbar and packaging too. No icon at all → text-only splash. See `@references/rules/splash.md`.

## Second renderer entry — splash (if the splash screen is on, Phase 3)

When a splash screen is enabled, `src/renderer/splash.html` is a **second renderer entry** so electron-vite builds it alongside the main renderer:

```ts
// electron.vite.config.ts — renderer section
renderer: {
  build: {
    rollupOptions: {
      input: {
        index: resolve(__dirname, "src/renderer/index.html"),
        splash: resolve(__dirname, "src/renderer/splash.html"),
      },
    },
  },
},
```

The main process loads the built `splash.html` (`out/renderer/splash.html`). Splash assets, orchestration, and CSP: `@references/rules/splash.md`.

## `.gitignore`

Delivered at the project root by plan task T1 (`@references/rules/plan.md` § 5). Single source of truth for what stays out of the repo. Comments in English (the authoring language). Socle common to every stack + the Electron build additions on top:

```gitignore
# --- Dependencies & build --------------------------------------------------
node_modules/
/dist/
/out/
/release/
.env

# --- App runtime data (defensive; normally under app.getPath("userData"), outside the repo) -
*.db
preferences.json
logs/

# --- Claude Code -----------------------------------------------------------
# Personal, never committed.
.claude/settings.local.json
.claude/agent-memory/
# NOTE: .claude/settings.json IS a delivered asset — do NOT ignore it.

# Local work plan — never committed.
tasks/

# Private specs. Only the published changelog is committed.
docs/*
!docs/release/
docs/release/*
!docs/release/CHANGELOG.md

# OS noise.
.DS_Store
Thumbs.db
desktop.ini
```

- **Build outputs are anchored** (`/dist/`, `/out/`, `/release/`) — the leading slash confines the pattern to the repo root. An unanchored `release/` would match at every level and hide `docs/release/` (the published changelog).
- **App runtime data is defensive** (`*.db`, `preferences.json`, `logs/`) — the app writes the SQLite DB, `preferences.json`, and logs under `app.getPath("userData")`, never the project folder (`@references/rules/security.md`), so these normally never appear in the repo. The patterns are a safety net matching `security.md`'s "no application data committed" rule; unanchored on purpose (defensive), and no legitimate committed file uses these names.
- **Never ignored** (delivered assets): `docs/release/CHANGELOG.md` (the negated pattern above), `.claude/settings.json`, the generated root `CLAUDE.md`, `test/`/`tests/`, and `scripts/` (`ensure-electron.cjs` must ship — a fresh clone's `npm install` breaks without it).
- Verify the template with `git add -A` + `git status`, **not** only `git check-ignore` — the negation rules make `check-ignore` misleading.

## Integrity verification

Detailed in `@references/rules/verification.md`. Key points: every constant reused in more than one file lives in `src/shared/config.ts` (zero color there — colors are tokens); zero hardcoded IPC channel string outside `src/shared/ipc-channels.ts`; `postinstall` → `scripts/ensure-electron.cjs` present in `package.json` (chained with `electron-builder install-app-deps` if `better-sqlite3`); dependency versions re-confirmed at generation and caret-pinned inside the documented peer ranges; `electron-builder.yml` + `dist` script only when packaging is enabled (Phase 1); `splash.html` registered as a second renderer entry when the splash is on (Phase 3).
