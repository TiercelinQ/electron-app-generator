# Electron security and process model - official standards

> Entries taken from the official Electron documentation. Cited by plan sub-tasks (`@references/rules/plan.md` § 4) as `standards/electron-security.md` § `<ID>`; read the cited entry only, never the whole file. The rules win: when an entry says `Rule:`, apply the rule section, the entry only gives its official origin. Version and check date: `standards/INDEX.md`.

### SEC-01 - No Node.js integration in renderers

Do not enable Node.js integration for content loaded in a renderer; the renderer has no direct access to `require` or other Node.js APIs.

- Source: https://www.electronjs.org/docs/latest/tutorial/security#2-do-not-enable-nodejs-integration-for-remote-content
- [vérif 2026-12-06]
- Rule: `@references/rules/security.md` § 1 (BrowserWindow, locked webPreferences)

### SEC-02 - Context isolation in every renderer

Enable `contextIsolation` in all renderers. Disabling it also disables process sandboxing for that process.

- Source: https://www.electronjs.org/docs/latest/tutorial/security#3-enable-context-isolation
- [vérif 2026-12-06]
- Rule: `@references/rules/security.md` § 1 (BrowserWindow, locked webPreferences)

### SEC-03 - Sandbox every renderer

Enable the sandbox in all renderers. Do not load, read or process untrusted content in an unsandboxed process, the main process included.

- Source: https://www.electronjs.org/docs/latest/tutorial/security#4-enable-process-sandboxing
- [vérif 2026-12-06]
- Rule: `@references/rules/security.md` § 1 (BrowserWindow, locked webPreferences)

### SEC-04 - Keep the web security switches on

Do not disable `webSecurity`, do not set `allowRunningInsecureContent` to true, do not enable `experimentalFeatures`, and never enable Blink features speculatively (`enableBlinkFeatures`).

- Source: https://www.electronjs.org/docs/latest/tutorial/security#6-do-not-disable-websecurity
- [vérif 2026-12-06]
- Rule: `@references/rules/security.md` § 1 (BrowserWindow, locked webPreferences)

### SEC-05 - Restrictive Content Security Policy

Define a Content Security Policy for every page the app loads, as restrictive as possible (for example `script-src 'self'`).

- Source: https://www.electronjs.org/docs/latest/tutorial/security#7-define-a-content-security-policy
- [vérif 2026-12-06]
- Rule: `@references/rules/security.md` § 4. Navigation and content

### SEC-06 - Handle session permission requests

Use `ses.setPermissionRequestHandler()` to decide permission requests instead of letting Electron grant them.

- Source: https://www.electronjs.org/docs/latest/tutorial/security#5-handle-session-permission-requests-from-remote-content
- [vérif 2026-12-06]
- Rule: `@references/rules/security.md` § 5. Permissions

### SEC-07 - Disable or limit navigation

Limit navigation to the known scope of the app, and block any other navigation.

- Source: https://www.electronjs.org/docs/latest/tutorial/security#13-disable-or-limit-navigation
- [vérif 2026-12-06]
- Rule: `@references/rules/security.md` § 4. Navigation and content

### SEC-08 - Disable or limit new windows

Register a handler that monitors the creation of new windows, and deny the ones the app does not need.

- Source: https://www.electronjs.org/docs/latest/tutorial/security#14-disable-or-limit-creation-of-new-windows
- [vérif 2026-12-06]
- Rule: `@references/rules/security.md` § 4. Navigation and content

### SEC-09 - No `shell.openExternal` on untrusted content

Never call `shell.openExternal` with untrusted content: it can be leveraged to execute arbitrary commands.

- Source: https://www.electronjs.org/docs/latest/tutorial/security#15-do-not-use-shellopenexternal-with-untrusted-content
- [vérif 2026-12-06]
- Rule: `@references/rules/security.md` § 4. Navigation and content

### SEC-10 - Validate the sender of every IPC message

Validate the `sender` of every incoming IPC message (the frame it comes from) before acting on it, in addition to validating its payload.

- Source: https://www.electronjs.org/docs/latest/tutorial/security#17-validate-the-sender-of-all-ipc-messages
- [vérif 2026-12-06]

### SEC-11 - One preload method per IPC message

Do not expose Electron APIs, especially IPC, directly to web content: never expose `ipcRenderer.send`, `invoke` or `on` as such, provide one method per IPC message, and do not pass a renderer callback straight to `ipcRenderer.on`. Context isolation and `contextBridge` alone do not make the bridge safe.

- Source: https://www.electronjs.org/docs/latest/tutorial/context-isolation#security-considerations
- [vérif 2026-12-06]
- Rule: `@references/rules/security.md` § 2 (Preload, minimal surface)

### SEC-12 - Expose the preload API through `contextBridge`

With context isolation, preload variables cannot be attached to `window` directly: expose them with `contextBridge`, and limit the renderer's access to Electron APIs as much as possible.

- Source: https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts
- [vérif 2026-12-06]
- Rule: `@references/rules/mvc.md` § Responsibilities (Preload)

### SEC-13 - `invoke` / `handle` for two-way IPC, no `sendSync`

Use `ipcRenderer.invoke` with `ipcMain.handle` for renderer-to-main calls that expect a result; avoid `ipcRenderer.sendSync`, which blocks the renderer.

- Source: https://www.electronjs.org/docs/latest/tutorial/ipc#note-legacy-approaches
- [vérif 2026-12-06]
- Rule: `@references/rules/mvc.md` § Responsibilities (Preload)

### SEC-14 - Errors thrown in a handler are not transparent

An error thrown inside an `ipcMain.handle` listener does not reach the renderer as it was thrown: return a structured result instead.

- Source: https://www.electronjs.org/docs/latest/tutorial/ipc#1-listen-for-events-with-ipcmainhandle
- [vérif 2026-12-06]
- Rule: `@references/rules/errors.md` § IPC result contract

### SEC-15 - Only serializable values cross IPC and the bridge

Only certain object types can pass through IPC channels, and custom prototypes or symbols cannot cross the context bridge: send plain data (DTOs), not class instances.

- Source: https://www.electronjs.org/docs/latest/tutorial/ipc#object-serialization
- [vérif 2026-12-06]

### SEC-16 - Prefer `UtilityProcess` over `child_process.fork`

For a Node.js child process the app forks itself, prefer the `UtilityProcess` API over `child_process.fork`. External binaries (such as `sf`) keep the runner of their rule.

- Source: https://www.electronjs.org/docs/latest/tutorial/process-model#the-utility-process
- [vérif 2026-12-06]

### SEC-17 - Keep Electron current

Use the latest available Electron version; older versions miss security fixes.

- Source: https://www.electronjs.org/docs/latest/tutorial/security#16-use-a-current-version-of-electron
- [vérif 2026-12-06]
- Rule: `@references/rules/security.md` § 7. Misc
