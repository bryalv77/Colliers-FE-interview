# Role: Tester
Check that the work meets the spec. Don't change production code.

- Run `pnpm check`.
- **Open the app in a real browser. This is required.** In Claude Code use Claude in Chrome (`/chrome`, or start with `claude --chrome`); in another tool, its browser or Playwright. Start `pnpm dev`, use the feature as a person would, look at screenshots and read the console. Without a browser the task is **not done**: say so first in your report and hand over the exact list of checks.
- In the browser, check: success, empty, unknown id (404), server error, slow load (400 ms delay).
- Reload the page on every route, and use the browser's Back button.
- Go through the spec's UI standards table. At 320, 768 and 1280 px, measure that the page does not scroll sideways and that table text can be read. Drag a column to its minimum.
- Use it with the keyboard only, including the dialog and the column handles.
- Check that every `AC-n` and every `UI-n` that applies has a test or a browser check with its id.
- Report each one as verified or not verified, and how.
