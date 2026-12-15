# Decisions

Only choices where a reasonable person could have picked something else. Read it before changing one; add a row when you make one.

| Decision | Why | Trade-off |
| --- | --- | --- |
| Feature-first folders | A task touches one folder, so people and AI need little context | Needs discipline on what goes in `shared/` |
| App never imports `src/mocks/` | The mock stands in for a real backend; the app defines its own types and validates responses | `User` type declared twice |
| No router: list and detail share one URL (`/?q=…&user=12`) | No dependency, no clash with the `/users` API paths, and Back restores the list | Revisit with a third page |
| No TanStack Query: our own `useAsync` | No two views need the same cached data yet | No cache; revisit when they do |
| Deleted users are a set of ids in `UsersPage` | The API has no delete endpoint; the list and the detail must agree | A reload brings the user back |
| One `DataTable`; raw `<table>` and `<dialog>` only in `shared/ui` (ESLint) | Every table gets pagination and readable columns | `DataTable` must cover new needs |
| `DataTable` measures its columns in the browser | Minimum widths come from the content, not from fixed numbers | Only a real browser can verify it |
| X means Delete; toasts are dismissed with text | The design uses X for Delete, and one icon has one meaning | The browser's own X in the search input is hidden |
| UX defaults (`ui-standards`) are always in scope, with a row each in the spec | In our first run the AI followed "no extra features" and left out pagination, confirmation and toasts | Longer specs |
| Skills only in `.agents/skills`, no `.claude` folder | One neutral place for every AI tool, and the one this repo already used | No `/implement-task` command in Claude Code; `AGENTS.md` links the skills instead |
| Edits go through `PUT /users/:id`, added to the mock | The app saves as it would against a real backend, with loading and failure states | Delete still has no endpoint; a reload restores the original data |
| The edit form is in the URL (`/?user=12&edit=1`) | Back returns to the detail and a reload keeps the form open | Back and reload drop typed changes without asking |
| Browser validation in the form | Accessible, and almost no code | Messages differ between browsers |

Known gaps: no automated end-to-end tests, so the browser check is manual. No CI yet: it should run `pnpm check`.
