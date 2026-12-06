# Official standards - Electron/React/TS (INDEX)

> Catalog of official standards for the generated app, each entry taken from the official documentation of its technology. Cited by plan sub-tasks next to the rules (`@references/rules/plan.md` § 4) and read **by entry, never whole**: read this file first, then only the entry a plan cites.
> The rules win. The rules are the generator's decisions; an entry gives the official origin of a practice. When an entry says `Rule:`, apply that rule section. A recommendation that contradicts a rule is not in this catalog.
> Checked on 2026-12-06 against: Electron docs 45.6.1 · TypeScript docs (latest release notes 6.0) · react.dev (no version shown, stack React 19) · Node.js API docs v26.14.0 (stack Node 24+: the v24 pages were not read). Version and freshness live here only; re-check after 3 months (`[vérif]` convention).

## Entry format

Each entry is a `### <ID> - <title>` heading, the standard in 1 to 3 sentences, then:

- `Source:` the official page (with its section anchor when there is one);
- `[vérif AAAA-MM-JJ]` the date the entry was checked on that page;
- `Rule:` (optional) the rule section that already covers it and wins.

IDs are stable and never reused. A plan cites an entry as `standards/<file>.md` § `<ID>`.

## Topic → file map

| You need… | File | IDs | Source |
|---|---|---|---|
| Electron security checklist, process model, preload and `contextBridge`, IPC | `electron-security.md` | `SEC-01` to `SEC-17` | electronjs.org/docs/latest/tutorial (security, process-model, context-isolation, ipc) |
| TypeScript strict flags, `any`, narrowing, type predicates, assertions | `typescript.md` | `TS-01` to `TS-11` | typescriptlang.org (tsconfig reference, handbook) |
| React purity, rules of Hooks, Effects, keys, Error Boundaries | `react.md` | `RCT-01` to `RCT-15` | react.dev (reference/rules, learn) |
| Node.js child processes, paths, `uncaughtException` | `node.md` | `NODE-01` to `NODE-08` | nodejs.org/api (child_process, path, process) |
