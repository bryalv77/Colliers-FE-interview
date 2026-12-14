# AGENTS.md

## Project Overview

This is a minimal React + TypeScript + Vite application (`User Manager`) with plain CSS and no additional UI or state libraries.

## Mock API (MSW)

A Mock Service Worker (MSW) intercepts network requests automatically on app startup (`src/main.tsx`). Handlers live in `src/mocks/handlers.ts`:

- `GET /users` — returns a JSON array of 100 mocked users (`{ id, name, surname, email, birthdate, role }`).
- `GET /users/:id` — returns the single mocked user matching the fixed numeric `id` (`1`–`100`), or `404` if not found.

## Working Guidelines

- Keep implementations simple and self-contained without adding unnecessary dependencies.
- Place application features inside the main content container in `src/App.tsx` (splitting into small components/modules under `src/` as needed).
- Run `npm run build` and `npm run lint` to verify type safety and linting before finishing.

## Skills

- **TypeScript Best Practices** ([`.agents/skills/typescript-best-practices/SKILL.md`](.agents/skills/typescript-best-practices/SKILL.md)): Read and apply whenever writing, refactoring, or reviewing TypeScript code, types, or React component props.
