# Users: list and detail

Status: approved

Ticket: [`docs/tickets/user-manager.md`](../tickets/user-manager.md) (two stories). Build order: list first, then detail.

## Goal
A user of the platform can find any person in the user list, see their full information, and act on it (email, edit, delete).

## Acceptance criteria

### Story 1: list with search
- **AC-1** Given the app, when I open the home page, then I see a table with the users from `GET /users`, and every user is reachable through pagination (Q1).
- **AC-2** Given the table, then it has exactly 4 columns: ID, Name, Surname, Role.
- **AC-3** Given the labelled search input above the table, when I type text, then only users whose name matches remain (ignoring case, accents and outer spaces; see Q2). Clearing it brings everyone back.
- **AC-4** Given the table, when I activate a column header, then rows sort by that column ascending, then descending. ID sorts as a number. *(From the design only.)*

### Story 2: detail
- **AC-5** Given the list, when I click a row, or open its name link with the keyboard, then I see that user's detail view.
- **AC-6** Given the detail view, then I see an avatar and all backend fields from `GET /users/:id`: ID, name, surname, email, birthdate, role.
- **AC-7** Given the detail view, then I see three actions: Email, Edit, Delete.
- **AC-8** Given the detail view, then Email is a `mailto:` link to that user's address, which opens the default mail software.
- **AC-9** Replaced by [`edit-user.md`](edit-user.md): Edit opens a form.
- **AC-10** Given the detail view, when I click Delete and confirm, then I return to the list, the user is no longer in it, and a toast confirms it. When I cancel, nothing changes.

## UI standards

| Standard | Applies? | In this feature |
| --- | --- | --- |
| UI-1 Pagination | Yes | List: 10 / 20 / 50 / 100 per page, default 20, "1–20 of 100", previous/next. Search, sort and page size reset to page 1; a page that no longer exists shows the last one |
| UI-2 Readable tables | Yes | List: column minimums measured from content, resize by drag and arrow keys, ellipsis with the full text available, sideways scroll inside the container |
| UI-3 Confirmation | Yes | "Delete Alice Alvarez?" with Cancel (initial focus) and Delete |
| UI-4 Toasts | Yes | Bottom right corner. Delete: "Alice Alvarez deleted", still visible after returning to the list. Email has none: the browser cannot tell us whether the mail software opened |
| UI-5 Icons | Yes | Sort, previous, next and back chevrons; mail, pencil; x only for Delete. The three actions are icon-only at 20 px, with an `aria-label` and the same `title`. The toast is dismissed with a text button |
| UI-6 Responsive | Yes | 320 / 768 / 1280. The detail card stacks avatar, fields and actions on narrow screens |
| UI-7 List state in the URL | Yes | `q`, `sort`, `dir`, `page`, `size`. Typing replaces the history entry; opening a user adds one, so Back restores the same list |

## UI states

| State | List | Detail |
| --- | --- | --- |
| Loading | "Loading users…" | "Loading user…" |
| Empty | "No users yet"; with a search, "No users match …" and a Clear search button | Unknown, invalid or deleted id: "User not found" and a link to the list |
| Error | Message and Retry, also for a response with an invalid shape | Message and Retry |
| Success | Search, table, pagination | Card with avatar, fields, actions |

## Assumptions and open questions

### Questions, answered by the user on 2026-12-15
- **Q1, ticket vs UI-1.** Paginate, with 10, 20, 50 or 100 rows per page (default 20).
- **Q2, search scope.** Match name, surname and the two together ("alice alv").
- **Q3, design vs UI-5.** Chevrons for sort. Delete uses the X from the design; the toast's dismiss button uses text, so X keeps one meaning.
- **Q4, action buttons.** Icon only, as in the design, with an accessible name. Toasts appear in the bottom right corner.
- **Q5, hamburger menu.** Not built: it is in the detail design only, with no described content.
- **Q6, how long a deletion lasts.** In memory only. The API has no delete endpoint, so a reload brings the user back.

### Assumptions
- The design shows 4 fields in the detail; the ticket asks for all the information. The ticket wins (6 fields).
- The backend sends no avatar, so it shows the user's initials.
- The detail is its own view, as in the design, not a modal. It has a "Back to users" link that the design lacks.
- The detail lives at `/?user=12` next to the list parameters. It needs no router, does not collide with the `/users` API paths, and survives a reload.
- Birthdate is shown as a readable date with no time zone shift.

## Browser checks
Done in Chrome after the build. Open items are not verified yet.
- [x] **UI-2** Columns fit their content; dragging stops at the full header; only the table scrolls sideways.
- [ ] **UI-2** Cut text ends in an ellipsis (no mock value is long enough to be cut).
- [x] **UI-6** No sideways page scroll at 320, 768 and 1280 px, in the list, detail, dialog and toast. Targets are at least 44 px high.
- [x] **UI-3** Escape closes the dialog, and focus then returns to Delete.
- [x] **UI-4** Toasts sit in the bottom right corner and move nothing.
- [x] **UI-5** Icons are recognisable and match in style.
- [x] **UI-7** Reload on the list and on `/?user=12`; Back and Forward.
- [ ] **AC-8** Email opens the default mail software.
- [x] Keyboard: search, resize, open a user, reach Delete, open and cancel the dialog.
- [ ] Screen reader.

## Out of scope
Editing (see [`edit-user.md`](edit-user.md)), a delete endpoint, creating users, filters other than search, the hamburger menu (Q5). No new dependencies.

## Files

Create:
- `src/features/users/types.ts`, `index.ts`
- `src/features/users/api/usersApi.ts`: fetches and validates both endpoints, distinguishes 404
- `src/features/users/lib/`: URL parsing, name filter, birthdate format
- `src/features/users/hooks/`: `useUsers`, `useUser`, `useUsersUrlState`
- `src/features/users/components/`: `UsersPage` (chooses list or detail, holds deleted ids), `UserList`, `UserDetail`, `UserCard`, `UserActions`, `UserNotFound`
- `src/shared/ui/`: `DataTable` (with `Pagination` and `ResizeHandle`), `ConfirmDialog`, `Toast`, `Icon`, `AppLink`, `LoadError`
- `src/shared/hooks/`: `useAsync`, `useColumnWidths`; `src/shared/lib/`: `columnWidths`
- Tests: `src/App.list.test.tsx`, `src/App.detail.test.tsx`, and `DataTable` and `Toast` next to their code

Change:
- `src/App.tsx`: toast provider and `UsersPage`
- `src/index.css`: shared colour tokens
- `docs/decisions.md`: at close
