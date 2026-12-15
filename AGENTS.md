# AGENTS.md

## Project Overview

This is a minimal React + TypeScript + Vite application (`User Manager`) with plain CSS and no additional UI or state libraries.

## Mock API (MSW)

A Mock Service Worker (MSW) intercepts network requests automatically on app startup (`src/main.tsx`). Handlers live in `src/mocks/handlers.ts`:

- `GET /users` — returns a JSON array of 100 mocked users (`{ id, name, surname, email, birthdate, role }`).
- `GET /users/:id` — returns the single mocked user matching the fixed numeric `id` (`1`–`100`), or `404` if not found.
- `PUT /users/:id` — replaces that user (the `id` cannot change) and returns it, or `404` if not found. Kept in memory: a page reload restores the original data.

## Working Guidelines

- Keep implementations simple and self-contained without adding unnecessary dependencies.
- Place application features inside the main content container in `src/App.tsx` (splitting into small components/modules under `src/` as needed).
- Run `npm run build` and `npm run lint` to verify type safety and linting before finishing.

## Skills

- **TypeScript Best Practices** ([`.agents/skills/typescript-best-practices/SKILL.md`](.agents/skills/typescript-best-practices/SKILL.md)): Read and apply whenever writing, refactoring, or reviewing TypeScript code, types, or React component props.

---

<!-- Everything above is the original project file. Everything below was added for the AI workflow. -->

## Commands

- `pnpm dev` — dev server (starts MSW automatically)
- `pnpm build` — typecheck + build
- `pnpm lint` — ESLint, including the architecture rules marked below
- `pnpm test` — Vitest + Testing Library, against the same MSW handlers as the app
- `pnpm check` — all three
- **Definition of done:** `pnpm check` passes, every acceptance criterion and UI standard in the spec has a test or a browser check, and the feature was used in a real browser (Claude in Chrome). No browser check, not done.

## Architecture (feature-first)

```
src/
├── App.tsx             # composes features, no business logic
├── features/<name>/    # api/ (only place that fetches) · hooks/ · components/ · types.ts · index.ts
├── shared/             # generic ui/, hooks/, lib/
├── mocks/              # MSW only; app code never imports it
└── test/               # Vitest setup
```

Dependency direction: `shared` ← `features` ← `App`. Import a feature only through its `index.ts`.

ESLint enforces: no `fetch` outside `api/`, no `mocks/` in app code, no feature internals from `App` or `shared`, no features in `shared`, no raw `<table>` or `<dialog>` outside `shared/ui`, no `window.alert/confirm`, no text characters as icons, at most 15 branches per function and 3 levels of nesting. Not enforced: one feature reaching into another with a relative path. Check that in review.

Page routes must not reuse an API path (`/users`, `/users/:id`): the mock, or a same-origin backend, would answer a page reload with JSON.

## Rules

1. Quality and a sound approach over finishing everything.
2. Plan before code. If something is unclear, ask.
3. Smallest change that meets the ticket **and** the UI standards. No other extras, no dependency without a reason in the plan.
   The [UI standards](.agents/skills/ui-standards/SKILL.md) (pagination, readable tables, confirmation, toasts, icons, responsive, URL state) are always in scope, even when the ticket does not mention them.
4. Every async view has loading, empty, error (with retry) and success states.
5. Components never call `fetch`. Validate API responses.
6. Semantic HTML, labels, keyboard support.
7. Say what you did not verify.
8. Follow the [code standards](.agents/skills/code-standards/SKILL.md): SOLID without extra layers, and as few comments as possible (only a *why* the code cannot show).
9. TDD: write a failing test first (red), the minimum code to pass it (green), then refactor.

## New task

When asked to implement a task, ticket or feature, read and follow [`.agents/skills/implement-task/SKILL.md`](.agents/skills/implement-task/SKILL.md). It runs the roles below in order and stops for human approval.

## Roles

Read the file for the job at hand:

- Plan → [`.agents/planner.md`](.agents/planner.md)
- Code → [`.agents/builder.md`](.agents/builder.md)
- Verify → [`.agents/tester.md`](.agents/tester.md)
- Review → [`.agents/reviewer.md`](.agents/reviewer.md)

## Docs

- [`docs/decisions.md`](docs/decisions.md) — why we chose this. Add a row only when a reasonable person could have chosen otherwise.
- `docs/tickets/` — the requests as we received them.
- `docs/features/<name>.md` — the plan for each feature. Start from [`_template.md`](docs/features/_template.md).
- [`docs/ai-workflow.md`](docs/ai-workflow.md) — for people: how to use this setup and why each piece exists.
