# TypeScript strict - official standards

> Entries taken from the official TypeScript documentation. Cited by plan sub-tasks (`@references/rules/plan.md` § 4) as `standards/typescript.md` § `<ID>`; read the cited entry only, never the whole file. The rules win: when an entry says `Rule:`, apply the rule section, the entry only gives its official origin. Version and check date: `standards/INDEX.md`.

### TS-01 - `strict` turns on the strict family

`strict` enables the strict mode family: `alwaysStrict`, `strictNullChecks`, `strictBindCallApply`, `strictBuiltinIteratorReturn`, `strictFunctionTypes`, `strictPropertyInitialization`, `noImplicitAny`, `noImplicitThis`, `useUnknownInCatchVariables`. Future versions may add stricter checks under this flag, so a TypeScript upgrade can raise new errors.

- Source: https://www.typescriptlang.org/tsconfig/#strict
- [vérif 2026-12-06]
- Rule: `@references/rules/config.md` § TypeScript

### TS-02 - No implicit `any`

With `noImplicitAny`, TypeScript errors wherever it would otherwise infer `any`; `any` is not type-checked and disables all further checking of the value.

- Source: https://www.typescriptlang.org/tsconfig/#noImplicitAny
- [vérif 2026-12-06]
- Rule: `@references/rules/config.md` § TypeScript

### TS-03 - `null` and `undefined` are their own types

Under `strictNullChecks`, `null` and `undefined` have distinct types: using them where a concrete value is expected is an error. `x == null` and `x != null` narrow out both.

- Source: https://www.typescriptlang.org/tsconfig/#strictNullChecks
- [vérif 2026-12-06]

### TS-04 - Initialize class properties in the constructor

`strictPropertyInitialization` raises an error when a declared class property is not set in the constructor.

- Source: https://www.typescriptlang.org/tsconfig/#strictPropertyInitialization
- [vérif 2026-12-06]

### TS-05 - No unused locals or parameters

`noUnusedLocals` and `noUnusedParameters` report unused local variables and parameters; a parameter whose name starts with `_` is exempt (the way to keep a required but unused parameter, such as the IPC event).

- Source: https://www.typescriptlang.org/tsconfig/#noUnusedParameters
- [vérif 2026-12-06]
- Rule: `@references/rules/config.md` § TypeScript

### TS-06 - Narrow with `typeof`, `in` and `instanceof`

`typeof` checks, the `in` operator and `instanceof` are type guards: TypeScript narrows the type in each branch they protect. Optional properties exist on both sides of an `in` check.

- Source: https://www.typescriptlang.org/docs/handbook/2/narrowing.html#typeof-type-guards
- [vérif 2026-12-06]

### TS-07 - Validate with user-defined type predicates

A validator returning `value is Type` is a type predicate: TypeScript narrows the argument in both the `if` and the `else` branch. This is the shape of an IPC payload guard that turns `unknown` into a DTO.

- Source: https://www.typescriptlang.org/docs/handbook/2/narrowing.html#using-type-predicates
- [vérif 2026-12-06]
- Rule: `@references/rules/security.md` § 3. IPC input validation (main side, in the controllers)

### TS-08 - Discriminated unions

Give each member of a union a shared literal property (such as `kind`, or `ok: true` / `ok: false`) so TypeScript narrows on it, instead of one type with optional fields.

- Source: https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions
- [vérif 2026-12-06]
- Rule: `@references/rules/errors.md` § IPC result contract

### TS-09 - Type assertions do not check anything

A type assertion (`as`) is erased at compile time and does no runtime checking: never use it to trust external data, validate it with a guard.

- Source: https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#type-assertions
- [vérif 2026-12-06]

### TS-10 - Avoid non-null assertions

Non-null assertions (`value!`) are error-prone when code moves; narrow the type instead.

- Source: https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions
- [vérif 2026-12-06]

### TS-11 - Assignments check the declared type

Assignability is always checked against the declared type, not the narrowed one: declare the widest type the variable must hold.

- Source: https://www.typescriptlang.org/docs/handbook/2/narrowing.html#assignments
- [vérif 2026-12-06]
