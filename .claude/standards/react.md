# React 19 - official standards

> Entries taken from the official React documentation (react.dev). Cited by plan sub-tasks (`@references/rules/plan.md` § 4) as `standards/react.md` § `<ID>`; read the cited entry only, never the whole file. The rules win: when an entry says `Rule:`, apply the rule section, the entry only gives its official origin. Version and check date: `standards/INDEX.md`.

### RCT-01 - Components and Hooks are pure

Components and Hooks must be pure and idempotent: the same props, state and context always return the same output.

- Source: https://react.dev/reference/rules/components-and-hooks-must-be-pure#components-and-hooks-must-be-idempotent
- [vérif 2026-12-06]

### RCT-02 - Side effects run outside render

Side effects do not run during render, because React can render a component several times: put them in event handlers or Effects. Local mutation of values created during the render is fine.

- Source: https://react.dev/reference/rules/components-and-hooks-must-be-pure#side-effects-must-run-outside-of-render
- [vérif 2026-12-06]

### RCT-03 - Props and state are immutable

Never mutate props or state directly; update state through its setter.

- Source: https://react.dev/reference/rules/components-and-hooks-must-be-pure#props-and-state-are-immutable
- [vérif 2026-12-06]

### RCT-04 - Hook values and JSX values are immutable

Do not modify the arguments passed to a Hook, the values a Hook returns, or a value after it was used in JSX.

- Source: https://react.dev/reference/rules/components-and-hooks-must-be-pure#return-values-and-arguments-to-hooks-are-immutable
- [vérif 2026-12-06]

### RCT-05 - React calls components and Hooks

Use components only in JSX, never call them as plain functions; call Hooks only inside components or custom Hooks, never pass them around as values.

- Source: https://react.dev/reference/rules#react-calls-components-and-hooks
- [vérif 2026-12-06]

### RCT-06 - Hooks at the top level only

Call Hooks at the top level of a component or custom Hook, before any early return; never inside loops, conditions, nested functions, `try`/`catch`/`finally`, event handlers, class components, or functions passed to `useMemo`, `useReducer` or `useEffect`.

- Source: https://react.dev/reference/rules/rules-of-hooks#only-call-hooks-at-the-top-level
- [vérif 2026-12-06]

### RCT-07 - Hooks only from React functions

Call Hooks only from function components or custom Hooks, never from regular JavaScript functions.

- Source: https://react.dev/reference/rules/rules-of-hooks#only-call-hooks-from-react-functions
- [vérif 2026-12-06]

### RCT-08 - Derive during render, not in an Effect

Do not use an Effect to transform data for rendering or to store derived values in state: compute them during render, and cache an expensive computation with `useMemo`.

- Source: https://react.dev/learn/you-might-not-need-an-effect#how-to-remove-unnecessary-effects
- [vérif 2026-12-06]

### RCT-09 - User events belong in event handlers

Code that runs because of a user interaction goes in the event handler, not in an Effect; use Effects only for code that must run because the component was displayed.

- Source: https://react.dev/learn/you-might-not-need-an-effect#sharing-logic-between-event-handlers
- [vérif 2026-12-06]

### RCT-10 - Clean up fetching Effects

An Effect that fetches data (for example through `window.api`) needs a cleanup function that ignores stale responses, to avoid race conditions.

- Source: https://react.dev/learn/you-might-not-need-an-effect#fetching-data
- [vérif 2026-12-06]

### RCT-11 - Subscribe to external stores with `useSyncExternalStore`

To subscribe to an external store, use `useSyncExternalStore` rather than a hand-written Effect.

- Source: https://react.dev/learn/you-might-not-need-an-effect#subscribing-to-an-external-store
- [vérif 2026-12-06]

### RCT-12 - Stable, unique keys

Every element returned directly from `map()` needs a key that is unique among its siblings and stable over time, taken from the data (an ID); never generate keys during render (such as `Math.random()`), and do not use the index when items can be inserted, deleted or reordered.

- Source: https://react.dev/learn/rendering-lists#rules-of-keys
- [vérif 2026-12-06]

### RCT-13 - Reset state with a key

To reset all the state of a component when its identity changes, render it with a different `key`.

- Source: https://react.dev/learn/you-might-not-need-an-effect
- [vérif 2026-12-06]

### RCT-14 - Error Boundaries are class components

An Error Boundary is a class component; it catches errors thrown during rendering by its children, distant ones included. Function components have no equivalent.

- Source: https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary
- [vérif 2026-12-06]
- Rule: `@references/rules/errors.md` § Rules

### RCT-15 - Strict Mode and the React ESLint plugin

React strongly recommends Strict Mode together with React's ESLint plugin to catch rule violations.

- Source: https://react.dev/reference/rules
- [vérif 2026-12-06]
- Rule: `@references/rules/config.md` § Dependency versioning
