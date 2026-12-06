# Node.js - official standards

> Entries taken from the official Node.js API documentation. Cited by plan sub-tasks (`@references/rules/plan.md` § 4) as `standards/node.md` § `<ID>`; read the cited entry only, never the whole file. The rules win: when an entry says `Rule:`, apply the rule section, the entry only gives its official origin. Version and check date: `standards/INDEX.md`.

### NODE-01 - Never pass unsanitized input to a shell

`child_process.exec()` runs its command through a shell, and so does `execFile()` with the `shell` option: never pass unsanitized user input to them, since shell metacharacters can trigger arbitrary command execution.

- Source: https://nodejs.org/api/child_process.html#child_processexeccommand-options-callback
- [vérif 2026-12-06]
- Rule: `@references/rules/security.md` § 3b. Process execution (if Salesforce CLI or any external CLI)

### NODE-02 - Spawn without a shell, arguments as an array

`execFile()` runs the file directly, without a shell by default; without a shell, I/O redirection and globbing are not available. Passing `args` together with `shell: true` is deprecated.

- Source: https://nodejs.org/api/child_process.html#child_processexecfilefile-args-options-callback
- [vérif 2026-12-06]
- Rule: `@references/rules/security.md` § 3b. Process execution (if Salesforce CLI or any external CLI)

### NODE-03 - `.bat` and `.cmd` files on Windows

`.bat` and `.cmd` files are not executable on their own without a terminal, and spawning them with the `shell` option is not recommended (DEP0190). The `sf` CLI shim is such a file: it goes through the runner of its rule.

- Source: https://nodejs.org/api/child_process.html#spawning-bat-and-cmd-files-on-windows
- [vérif 2026-12-06]
- Rule: `@references/rules/sf-cli.md` § Principle

### NODE-04 - `path.join` normalizes and needs strings

`path.join()` joins its segments and normalizes the result; it throws a `TypeError` if a segment is not a string.

- Source: https://nodejs.org/api/path.html#pathjoinpaths
- [vérif 2026-12-06]

### NODE-05 - `path.resolve` builds an absolute path

`path.resolve()` processes its arguments from right to left until it has built an absolute path.

- Source: https://nodejs.org/api/path.html#pathresolvepaths
- [vérif 2026-12-06]

### NODE-06 - `path.isAbsolute` is no traversal guard

`path.isAbsolute()` is not safe for mitigating path traversal: resolve the path, then check that it stays under the allowed directory.

- Source: https://nodejs.org/api/path.html#pathisabsolutepath
- [vérif 2026-12-06]
- Rule: `@references/rules/security.md` § 3. IPC input validation (main side, in the controllers)

### NODE-07 - Windows and POSIX paths

`path` behaves according to the current OS; use `path.win32` or `path.posix` when a result must not depend on it.

- Source: https://nodejs.org/api/path.html#windows-vs-posix
- [vérif 2026-12-06]

### NODE-08 - `uncaughtException` is a last resort

The `'uncaughtException'` handler is a last-resort mechanism: it is not safe to resume normal operation after it; use it for synchronous cleanup of allocated resources, and leave recovery or restart to an external process. Adding a handler overrides the default exit behavior, and exceptions thrown inside it are not caught.

- Source: https://nodejs.org/api/process.html#warning-using-uncaughtexception-correctly
- [vérif 2026-12-06]
- Rule: `@references/rules/errors.md` § Rules
