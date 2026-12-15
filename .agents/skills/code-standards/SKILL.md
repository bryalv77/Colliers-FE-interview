---
name: code-standards
description: Code quality rules for this repo - SOLID applied to React, naming, and as few comments as possible. Read whenever writing, refactoring or reviewing code.
---

# Code standards

## Comments: as few as possible
- The default is no comment. If code needs explaining, first rename it or split it.
- The only valid comment says **why**, when the code cannot: a browser bug, a business rule, a deliberate limit. One line.
- Never: describing what the next line does, section banners, commented-out code, JSDoc that repeats the types, notes about the change ("added for AC-3"). `TODO` goes in the spec, not in the code.

## SOLID, as it applies here
- **Single responsibility.** One reason to change per file: `api/` talks to the server, `lib/` has pure logic, hooks hold state, components render. If you need "and" to describe it, split it.
- **Open/closed.** Extend by passing data or children (`columns`, `children`), not by adding an `if` for each caller. A shared component never knows which feature uses it.
- **Liskov.** A component that wraps a native element behaves like it: same `disabled`, `type`, focus and keyboard.
- **Interface segregation.** Props ask only for what is used: `name: string`, not the whole `user`, if only the name is shown.
- **Dependency inversion.** Components depend on hooks and typed functions, never on `fetch`, MSW or URL details.

## Good practice
- SOLID is not a reason to add layers. No abstraction with a single use, no "just in case" options. Extract on the second real use.
- Names say the intent: `isDeleting`, not `flag`. Functions are verbs, components are nouns.
- Derive values while rendering. `useEffect` is only for synchronising with something outside React.
- Return early instead of nesting. No magic numbers: name them.
- Handle every error: show it or rethrow it. Never an empty `catch`.

## Check before finishing
Read your diff once only to delete: comments, unused options, and wrappers that add nothing.
