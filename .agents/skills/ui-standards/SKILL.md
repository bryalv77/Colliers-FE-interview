---
name: ui-standards
description: Required UX defaults for every screen in this repo - tables, pagination, confirmations, toasts, icons, responsive. Read whenever planning, building, testing or reviewing anything a user sees, even if the ticket does not mention them.
---

# UI standards

These are requirements, not suggestions. A ticket rarely mentions them; they apply anyway.
The only ways out: the ticket explicitly says otherwise, or a person approves the exception in the spec.

Each one is built once in `src/shared/ui/` and reused. If the component does not exist yet, the first task that needs it creates it. No UI or icon library.

## UI-1 Pagination · `DataTable`
- Every list of records is paginated, whatever its size today.
- The user picks the rows per page: **10, 20, 50 or 100**. Default 20.
- Show the visible range and the total ("21–40 of 100"), with previous and next buttons, disabled at the ends.
- Changing the search, the sort or the page size goes back to page 1. If the current page stops existing, show the last one.

## UI-2 Readable tables · `DataTable`
- Text in a table is never squashed until it cannot be read. Each column has a minimum width **measured from its own content**, not a hardcoded number: at least its full header, with its icon.
- By default a column fits its widest visible value on one line.
- The user can resize columns by dragging the header's edge, and with the arrow keys when the handle has focus (`role="separator"` with `aria-valuenow`). A column never goes below its minimum. Text that no longer fits ends in an ellipsis and stays available in full.
- The table keeps its height while the user searches: it reserves the space of a full page, and the "no matches" message appears inside it. Nothing below it moves.
- When the columns do not fit the screen, the table scrolls sideways inside its own container. The page never does.

## UI-3 Confirmation · `ConfirmDialog`
- Every action that deletes or cannot be undone asks first, even if the ticket says "on click, delete".
- The dialog names the thing affected ("Delete Alice Alvarez?"). Its buttons say the action ("Delete", "Cancel"), not "OK" or "Yes".
- Use the native `<dialog>` with `showModal()`. Focus starts on Cancel, Escape cancels, and focus returns to the button that opened it. Never `window.confirm`.

## UI-4 Toasts · `Toast`
- The result of any action appears as a toast: done, failed, or "not available yet". Never as a loose label in the page.
- Toasts appear in the **bottom right corner** of the screen and float above the layout, so nothing moves. They are announced (`role="status"`, or `role="alert"` for failures), can be dismissed, and leave on their own after about 5 seconds. Failures stay until dismissed. They survive a change of page.
- Not for a view that failed to load: that keeps its message and Retry in place.

## UI-5 Icons · `Icon`
- Minimal line icons, inline SVG: 24 viewBox, `stroke="currentColor"`, width 1.5, round ends, no fill. Shown at 16 px, or 20 px in buttons without text.
- Sort, previous, next and back use chevrons. One icon means one thing in the whole app.
- Never emoji or text characters as icons (✉ ✎ ✕ ↑ ←).
- Decorative next to text: `aria-hidden`. An icon-only button has an `aria-label` and the same text as a `title`.

## UI-6 Responsive
- Works from 320 px wide with no sideways page scroll. Check 320, 768 and 1280.
- Touch targets are at least 44 px high. Content wraps or stacks; it is never cut off.

## UI-7 List state in the URL
- Search, sort, page and page size live in the URL, so reload, share and Back keep the view. Invalid values fall back to the defaults.

## How to test them
jsdom has no layout. Unit tests cover behaviour (paging, dialog, toasts, keyboard). Widths, scrolling and overflow are measured in a real browser; if you could not do it, report UI-2 and UI-6 as not verified.
