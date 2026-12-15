---
name: typescript-best-practices
description: Read and apply whenever writing, refactoring, or reviewing TypeScript code, types, or React component props in this repo.
---

# TypeScript best practices

The compiler already enforces `verbatimModuleSyntax`, `erasableSyntaxOnly` and `noUnused*`.

1. **No `any`.** Use `unknown` at boundaries (API responses, `JSON.parse`) and narrow it before use.
2. **Own your types.** Domain types live in `features/<name>/types.ts`. Never import types from `src/mocks/`.
3. **Union literals, not enums** (`erasableSyntaxOnly` forbids enums): `type UserRole = 'Admin' | 'Manager' | 'Editor' | 'Viewer'`.
4. **`import type`** for type-only imports.
5. **Props:** `interface FooProps`, no `React.FC`; callbacks named `onXxx`.
6. **Async state as a union**, not boolean flags:
   `{ status: 'loading' } | { status: 'error'; error: Error } | { status: 'success'; data: T }`
7. **Exhaustive `switch`** on unions: end with a `never` check.
8. **No `!` or `as` to silence errors.** Narrow first; if a cast is unavoidable, comment why it is safe.
9. **Annotate return types** of exported functions and hooks; let inference handle locals.
10. **Immutable by default:** `const`, `readonly`; never mutate state.

Check: `pnpm build` passes with zero type errors.
