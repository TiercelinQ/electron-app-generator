# Salesforce CLI integration rules — Electron app

> Conditional — only when Phase 1 "Salesforce CLI" = `Yes`. When enabled, the default scaffold is **runner + typed helpers + a starter Org Manager** (`@references/rules/mvc.md`). Targets the **`sf` v2 CLI** only. The app never handles OAuth tokens — `sf` owns the auth flow and the OS keychain.

The runner lives in the **main process** (`src/main/models/sf-cli.ts`) — the renderer never spawns a process. The Org Manager view reaches it through the standard IPC path (`@references/rules/mvc.md`): `view → window.api → preload → controller → model`.

## Command catalog (source of truth for sf commands/flags)

This rule is the **hub** that routes every sf-aware skill to the command catalog under `.claude/sf-cli-reference/`. Whenever you write or modify an `sf` invocation (a helper's `argv`, a new subcommand, a flag):

1. **Never invent** an `sf` command, subcommand, or flag from memory — verify it against the catalog.
2. Read `sf-cli-reference/INDEX.md` first (small: convention + capability → file map), then **open only the section file** matching the capability you need (`auth-orgs.md`, `metadata-deploy.md`, `apex.md`, `data.md`, `packaging.md`, `users-schema.md`, `platform-api.md`, `advanced.md`). **Never read the whole catalog** — it is large; section-scoped reads keep the context lean.
3. Each catalog entry states the exact flags and whether `--json` / `--api-version` / `-o, --target-org` apply. The typed helpers below source their `argv` from there.
4. The catalog reflects `sf` v2 at a given release; field names/flags drift across versions. For anything uncertain or recent (`advanced.md` plugins), confirm against the installed CLI with `sf <command> --help`.

## Principle

The main process shells out to the user's `sf` binary with `--json` and parses the envelope. Everything the integration needs (orgs, auth, SOQL, Tooling API, metadata, Apex) is an `sf` subcommand — no `jsforce`/`@salesforce/core` dependency.

- `sf` is a **runtime prerequisite**; if absent → a clear toast (the runner maps `ENOENT`). The official Salesforce Extension Pack / DX tooling is a documented optional recommendation in the README only — never a hard dependency of the generated app.
- **Resolve `sf` cross-OS via a `sfPath` preference (no platform branch).** When persistent preferences are enabled (Phase 1), store an optional `sfPath` key in `preferences.json` (`preferences.model.ts`): empty → the bare command `sf` is resolved from PATH (`findOnPath` below); set → the configured absolute path is used. Inject the reader into the model: `new SfCli(() => preferencesModel.get("sfPath") || "sf")`. This covers non-standard installs (the standalone installer's bundled binary, custom paths) on every OS without an `if (win32)`.
- **Never resolve `sf` from the current directory**: on Windows, both `cross-spawn` (its `which` lookup) and `cmd.exe` look in the current directory before PATH, so a `sf.cmd` dropped in the folder the app was started from (a Downloads folder, for example) would run instead of the CLI (checked on cross-spawn 7.0.6, 2027-01-02). `findOnPath` returns the absolute path found in PATH only (the quotes around an entry are removed, an empty or relative entry is skipped), and the child gets `NoDefaultCurrentDirectoryInExePath=1` and the same cleaned PATH, which cover the `node` call inside the shim. All are needed: the absolute path alone still lets a planted `node.cmd` run, and the variable does not cover a `.` written in PATH (checked with a fake `node.cmd`, 2027-01-02).
- **Install (cross-OS, documented in the README, not imposed)**: the official `sf` installer for the user's OS bundles its own Node and avoids coupling to the system Node version; `npm install -g @salesforce/cli` also works but runs on the system Node. Either way the app only needs `sf` reachable (PATH or `sfPath`).
- **Use `cross-spawn`, not `node:child_process`.** On Windows the `sf` binary is a `sf.cmd` shim; a bare `child_process.spawn("sf", …, { shell:false })` fails with `ENOENT` (and Node's security fix blocks running a `.cmd` without a shell). `cross-spawn` resolves the shim and runs it through `cmd.exe /d /s /c` with each argument quoted and escaped, but it doubles the escaping only for a shim under `node_modules/.bin`. The global npm shim (`%AppData%\npm\sf.cmd`) hands `%*` to a second `cmd.exe` parse, so an argument with an odd number of `"` followed by `&`, `|`, `<` or `>` runs a command (checked on cross-spawn 7.0.6, 2026-12-06). The runner therefore refuses any argument that contains `"`. Add `cross-spawn` (dependency) + `@types/cross-spawn` (dev), see `@references/rules/config.md`. `esModuleInterop` is already true under electron-vite; `electron-vite` bundles `cross-spawn` into the main bundle automatically (no extra config).
- **No line break in an argument**: `cmd.exe` stops reading the line there, which drops the rest, `--json` included (checked with a fake `sf.cmd`, 2027-01-02). `run()` refuses such a value; a helper that takes a free text (SOQL) replaces its line breaks with spaces before the call: `soql.replace(/[\r\n]+/g, " ")`.

## Runner — `src/main/models/sf-cli.ts`

```ts
import spawn from "cross-spawn";          // resolves the Windows sf.cmd shim (run through cmd.exe: see the guard in run())
import { existsSync } from "node:fs";
import { delimiter, isAbsolute, join } from "node:path";
import type { IpcResult } from "../../shared/types";

/** Folders of PATH without quotes (Windows accepts them around an entry). An empty or relative entry means the current directory: left out. */
function pathDirs(): string[] {
  return (process.env.PATH ?? "").split(delimiter).map((entry) => entry.replace(/"/g, "")).filter((dir) => isAbsolute(dir));
}

/** Absolute path of `bin` in PATH, never in the current directory. Only Windows searches it: elsewhere, or for a configured path, `bin` is returned as is. */
function findOnPath(bin: string): string | undefined {
  if (process.platform !== "win32" || /[\\/]/.test(bin)) return bin;
  const exts = (process.env.PATHEXT ?? ".COM;.EXE;.BAT;.CMD").split(";");
  for (const dir of pathDirs()) {
    const found = exts.map((ext) => join(dir, bin + ext)).find((file) => existsSync(file));
    if (found) return found;
  }
  return undefined;
}

export interface SfEnvelope<T> { status: number; result: T; warnings?: string[]; message?: string; name?: string; }

const NOT_FOUND = "Salesforce CLI (sf) introuvable. Installez le CLI ou définissez la préférence `sfPath`.";

export class SfCli {
  /** `resolveBin` returns the sf command/path to run (PATH or the `sfPath` preference). Cross-OS, no platform branch. */
  constructor(private readonly resolveBin: () => string = () => "sf") {}

  /** Run `sf <args> --json`. args is an ARRAY — never a concatenated shell string (security). */
  async run<T>(args: string[]): Promise<IpcResult<T>> {
    // Windows: cmd.exe re-parses a global npm sf.cmd, where a " in an argument breaks out of its quotes.
    if (args.some((a) => a.includes('"'))) return this.fail("Le caractère \" n'est pas accepté dans une valeur transmise à sf.");
    // Windows: cmd.exe stops at a line break, the rest of the command (--json included) would be lost.
    if (args.some((a) => /[\r\n\0]/.test(a))) return this.fail("Une valeur transmise à sf contient un retour à la ligne.");
    const bin = findOnPath(this.resolveBin());
    if (!bin) return this.fail(NOT_FOUND);
    return new Promise((resolve) => {
      const child = spawn(bin, [...args, "--json"], {   // cross-spawn, args array
        // No lookup in the current directory, neither by cmd.exe nor through a "." written in PATH.
        env: { ...process.env, PATH: pathDirs().join(delimiter), NoDefaultCurrentDirectoryInExePath: "1" },
      });
      child.stdout?.setEncoding("utf8");                 // cross-spawn types streams as nullable
      child.stderr?.setEncoding("utf8");
      let out = "", err = "";
      child.stdout?.on("data", (d) => (out += d));
      child.stderr?.on("data", (d) => (err += d));
      child.on("error", (e) =>
        resolve(this.fail(e.message.includes("ENOENT") ? NOT_FOUND : e.message)));
      child.on("close", () => {
        let parsed: SfEnvelope<T> | undefined;
        try { parsed = JSON.parse(out || err); } catch { /* non-JSON output */ }
        if (!parsed) return resolve(this.fail("Réponse sf illisible.", err || out));
        if (parsed.status !== 0) return resolve(this.fail(parsed.message ?? "Commande sf en échec.", parsed.name));
        resolve({ ok: true, data: parsed.result });
      });
    });
  }
  private fail(message: string, description?: string): IpcResult<never> {
    return { ok: false, error: { type: "danger", message, description } };
  }
}
```

- `spawn(bin, [...args, "--json"])` via **`cross-spawn`**: argument array. On Windows cross-spawn runs the `.cmd` shim through `cmd.exe`, so `run()` first refuses any argument that contains `"`, the only character that breaks out of a quoted argument through the global npm shim. User values (alias, SOQL) are **separate array elements**, never spliced into a string; SOQL string literals use single quotes. Together this is the command-injection guard (`@references/rules/security.md`).
- The runner returns `IpcResult<T>` (`@references/rules/errors.md`) — **not** the vscode `Result<T>`. The controller surfaces the failure as a toast; the renderer only reads `result.ok`.
- **Decode each stream, never each chunk**: `setEncoding("utf8")` on `stdout` and `stderr` before the first read. `out += d` on raw chunks decodes each one alone, so an accented character cut between two chunks of a long answer comes back as replacement characters (checked with a fake `sf`, 2027-01-02).
- Parse **defensively**: `sf` field names vary across CLI versions. Read the `status`/`result` envelope, guard missing fields, and verify the actual shape at generation time against the installed `sf`.
- Map a non-zero `status` / `ENOENT` / unparseable output to an `IpcResult` error — the controller decides the toast.

## Typed helpers (on top of the runner)

```ts
listOrgs(): Promise<IpcResult<OrgInfo[]>>             // sf org list           → result.nonScratchOrgs / scratchOrgs (defensive)
getDefaultOrg(): Promise<IpcResult<string | undefined>>  // sf config get target-org
setDefaultOrg(alias: string): Promise<IpcResult<void>>   // sf config set target-org=<alias>
loginWeb(alias: string): Promise<IpcResult<void>>    // sf org login web --alias <alias>   (sf opens the browser)
logout(alias: string): Promise<IpcResult<void>>      // sf org logout --target-org <alias> --no-prompt
reconnect(alias: string): Promise<IpcResult<void>>   // re-run login web for an expired token
query(soql: string, org?: string): Promise<IpcResult<QueryResult>>          // sf data query --query <soql> (line breaks → spaces)
queryTooling(soql: string, org?: string): Promise<IpcResult<QueryResult>>   // sf data query --use-tooling-api --query <soql> (line breaks → spaces)
retrieve(args): Promise<IpcResult<...>>              // sf project retrieve start
deploy(args): Promise<IpcResult<...>>                // sf project deploy start
runApex(file: string, org?: string): Promise<IpcResult<...>>                // sf apex run --file <file>
```

- Each helper builds the args array and delegates to `run<T>()`. Model the return types defensively (only the fields the UI uses). DTOs (`OrgInfo`, `QueryResult`) live in `src/shared/types.ts`.
- **Every helper's command and flags are verified against the catalog** (the comment after each helper points at its capability): orgs/auth/config → `sf-cli-reference/auth-orgs.md`, `query`/`queryTooling` → `data.md`, `runApex` → `apex.md`, `retrieve`/`deploy` → `metadata-deploy.md`. Do not guess a flag — look it up in the matching section file.
- `OrgInfo`: read `alias`, `username`, `connectedStatus` (e.g. `Connected`, `RefreshTokenAuthError`), `isDefaultUsername`, `instanceUrl` when present.

## Auth orchestration

- The main process **drives** `sf org login/logout` and `sf config set target-org`; it never reads, writes, or stores a token. `sf` performs the OAuth web flow and stores tokens in its own keychain.
- "Reconnect on expired token" = re-run `sf org login web` for that alias (`connectedStatus === "RefreshTokenAuthError"`).
- The app may persist a **non-secret** alias in `preferences.json`; never a token (`@references/rules/security.md`). If a real secret ever has to be stored, use Electron's `safeStorage` — never plain `preferences.json`.

## Starter Org Manager (default scaffold)

One entity = `model + controller + view` (`@references/rules/mvc.md`). The Org Manager is that entity for the `sf` integration:

- **Model** (`src/main/models/sf-cli.ts`): the runner + typed helpers above.
- **Controller** (`src/main/controllers/org.controller.ts`): one `ipcMain.handle` per `sf:org:*` channel, each validating its input (alias non-empty, expected type) before calling the helper, returning `IpcResult<T>`. Channels declared in `src/shared/ipc-channels.ts` (`@references/rules/config.md`):
  - `sf:org:list` → `listOrgs`
  - `sf:org:login` → `loginWeb` (alias from the renderer, validated)
  - `sf:org:logout` → `logout` (after a styled confirmation modal in the view)
  - `sf:org:reconnect` → `reconnect`
  - `sf:org:setDefault` → `setDefaultOrg`
- **Preload** (`src/preload/index.ts`): one named function per channel (`sfOrgList`, `sfOrgLogin(alias)`, `sfOrgLogout(alias)`, `sfOrgReconnect(alias)`, `sfOrgSetDefault(alias)`), declared in the `WindowApi` interface (`src/shared/types.ts`).
- **View** (`src/renderer/src/views/OrgView.tsx`): lists orgs from `window.api.sfOrgList()`, shows connected (Lucide `CircleCheck`) vs disconnected (Lucide `CircleX`) state and marks the default org, with buttons add / remove / reconnect / set-default / refresh. Icon colors via tokens (`--icon-success` / `--icon-danger`), no business logic (it reads `result.ok` and toasts via `useToast`). After any mutating action, re-list the orgs.

## Anti-patterns — what NOT to do

- **Do not** build the `sf` command as a concatenated string or use `shell: true` with interpolated input — pass an args array via `cross-spawn`.
- **Do not** remove the `"` guard or the line-break guard of `run()`, or call `spawn` outside `run()`: cross-spawn escapes a global npm `sf.cmd` only once.
- **Do not** pass the bare name `sf` to `spawn`: go through `findOnPath`, and keep `NoDefaultCurrentDirectoryInExePath` and the PATH of `pathDirs` in the child environment.
- **Do not** call `node:child_process.spawn("sf", …)` directly — on Windows it fails to resolve the `sf.cmd` shim (`ENOENT`). Use `cross-spawn`.
- **Do not** spawn `sf` from the renderer or the preload — the runner lives in `src/main/models/` and is reached only through IPC.
- **Do not** read, store, or log an org token — `sf` owns tokens; the app stores at most a non-secret alias.
- **Do not** add `jsforce`/`@salesforce/core` for the v1 use cases — the CLI covers them.
- **Do not** return a raw `Promise` rejection across the IPC — the runner returns `IpcResult<T>`; the controller never re-throws a known sf failure (`@references/rules/errors.md`).
- **Do not** assume exact `sf --json` field names — parse defensively and verify against the installed CLI.
- **Do not** target `sfdx` (legacy) — `sf` v2 only.

## Integrity verification

Detailed in `@references/rules/verification.md`. Key points (if sf enabled): all `sf` calls go through `src/main/models/sf-cli.ts` via **`cross-spawn`** with an args array (no `node:child_process` direct, no shell, no renderer spawn); `run()` refuses an argument containing `"` or a line break, and the SOQL helpers replace line breaks with spaces; output decoded with `setEncoding("utf8")` on each stream; `sf` resolved from PATH (`findOnPath`, never the current directory) or the `sfPath` preference; ENOENT → clear toast pointing to install / `sfPath`; no token stored/logged; Org Manager channels validate input and the view refreshes after a mutation; `cross-spawn` bundled by electron-vite into the main bundle; README documents the cross-OS `sf` prerequisite + `sfPath` + optional tooling recommendation.
