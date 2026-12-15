# Edit user

Status: done

Ticket: [`docs/tickets/edit-user.md`](../tickets/edit-user.md). Replaces AC-9 of [`users.md`](users.md) ("editing is not available yet").

## Goal
A user of the platform can correct another user's information from the detail view, and see the change in the detail and in the list.

## Acceptance criteria
The ticket has none; these are proposed.
- **AC-1** Given the detail view, when I click Edit, then the card becomes a form with the current name, surname, email, birthdate and role. The ID is shown but cannot be edited.
- **AC-2** Given the form, when I change fields and click Save, then the app sends `PUT /users/:id`, returns to the detail with the new values, and a toast confirms it.
- **AC-3** Given a saved change, when I go back to the list, then the table, its search and its sort use the new values.
- **AC-4** Given an empty or blank name or surname, an empty or malformed email, or an empty or future birthdate, when I click Save, then nothing is sent and the invalid field is pointed out.
- **AC-5** Given the form, when I click Cancel, then I return to the detail and nothing changed. If I had typed changes, it asks first.
- **AC-6** Given a save in progress, then Save is disabled and reads "Saving…", so it cannot be sent twice.
- **AC-7** Given a save that fails, then an error toast says so and the form keeps what I typed, so I can try again.

## UI standards

| Standard | Applies? | In this feature |
| --- | --- | --- |
| UI-1 Pagination | No | No new list; the existing one is unchanged |
| UI-2 Readable tables | No | No new table; the existing one measures the edited values itself |
| UI-3 Confirmation | Yes | Cancel with changes: "Discard changes to Alice Alvarez?" with Cancel and Discard. Saving does not ask: it can be edited again |
| UI-4 Toasts | Yes | "Alice Alvarez was updated." Failure: "We could not save the changes. Try again.", which stays until dismissed |
| UI-5 Icons | Yes | Edit keeps its pencil. Save and Cancel are text only |
| UI-6 Responsive | Yes | One column of fields, 44 px high, checked at 320 / 768 / 1280 |
| UI-7 List state in the URL | Yes | The form is `/?user=12&edit=1` and keeps the list parameters. Reload keeps the form open; browser Back returns to the detail |

## UI states
- **Loading:** "Loading user…", as in the detail. While saving, see AC-6.
- **Empty:** unknown or deleted user: "User not found", as in the detail.
- **Error:** load failure: message and Retry, as in the detail. Save failure: AC-7.
- **Success:** the form; after saving, the detail with the new values.

## Assumptions and open questions

### Questions, answered by the user on 2026-12-15 (all proposals accepted)
- **Q1, scope.** "Edit crud" is read as editing an existing user. Creating users and a real delete endpoint stay out.
- **Q2, where a change is saved.** The API has no write endpoint. Proposal: add `PUT /users/:id` to the mock, kept in memory, so a page reload restores the original data (as delete does today).
- **Q3, validation messages.** Proposal: the browser's own validation (`required`, `type="email"`, `max`), with no custom error text. The alternative is our own message under each field: more code, more consistent across browsers.

### Assumptions
- There is no design: the form takes the place of the fields inside the same card.
- All fields except the ID can be edited, and all are required. Outer spaces in text are trimmed.
- "Back to users" is hidden while editing, so Cancel is the only in-app way out and can ask first. Browser Back and reload discard typed changes without asking.
- Save and Cancel replace the form's history entry, so browser Back never reopens it.

## Browser checks
Done in Chrome after the build and, for what the review changed, again after the fixes.
- [x] **AC-1 to AC-3, AC-5 to AC-7**, keyboard included; a failed save returns focus to Save.
- [x] **AC-4** The browser points out a blank name. The other invalid values are covered by tests only.
- [x] **UI-3** Focus starts on Cancel; Escape closes the dialog and returns focus.
- [x] **UI-6** No sideways scroll at 320, 768 and 1280 px; every control is 44 px high.
- [x] **UI-7** Direct load of the form, Back and Forward.
- [ ] Screen reader, and browsers other than Chrome.

## Out of scope
Creating users, a delete endpoint, changes that survive a reload, editing from the list, permissions, duplicate email checks, concurrent edits. No new dependencies.

## Files

Create:
- `src/features/users/components/UserForm.tsx`: the form, saving, and the discard confirmation
- `src/App.edit.test.tsx`

Change:
- `src/mocks/handlers.ts`: `PUT /users/:id`, with a reset for tests; `src/test/setup.ts`: call it
- `src/features/users/api/usersApi.ts`: `updateUser`, with a validated response
- `src/features/users/lib/usersUrl.ts`, `hooks/useUsersUrlState.ts`: the `edit` parameter
- `src/features/users/components/`: `UsersPage`, `UserDetail`, `UserCard`, `UserActions`, `users.css`
- `src/App.detail.test.tsx`: remove the old AC-9 test
- `AGENTS.md` (mock API), `docs/features/users.md` (AC-9 replaced), `docs/decisions.md` (at close)
