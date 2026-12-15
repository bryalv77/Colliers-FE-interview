---
name: implement-task
description: Take a ticket from request to verified code in this repo - spec, human approval, TDD build, verification. Use when asked to implement a task, ticket, user story or new feature.
---

# Implement a task

Input: a ticket (text, file or link) and its designs. If it is missing, ask for it.

1. **Plan.** Follow `.agents/planner.md`. Write `docs/features/<name>.md` with status `draft`.
   **Stop.** Show the criteria, the UI standards table, the assumptions and the open questions. Continue only when a person approves; then set the status to `approved`.
2. **Build.** Follow `.agents/builder.md`. Write the tests for the criteria, run them and show that they fail for the right reason. Then write the minimum code.
3. **Verify in the browser.** Follow `.agents/tester.md`. Passing tests are not enough: open the app in Chrome and use it.
   If a criterion or a UI standard fails, write a failing test if jsdom can show it, and go back to step 2. If the spec was wrong, fix the spec first and say so.
4. **Review.** Follow `.agents/reviewer.md` on the whole diff, in a clean session or subagent when the tool has one: whoever wrote the code does not see its problems. Fix what is blocking or important, then repeat step 3 for what changed.
5. **Close.** Add a row to `docs/decisions.md` for each decision where a reasonable person could have chosen otherwise. If a mistake could happen again, add a lint rule, or a line in `AGENTS.md` if it cannot be linted. Set the status to `done` only if steps 3 and 4 were completed; otherwise leave it `approved` and say what is missing.
   Report each criterion as verified or not verified, and what is left for the person to decide.

Several tickets: plan them all and ask for approval once, then finish one before starting the next. Do not commit unless asked.
Small fix with no new behaviour: skip the spec, keep the failing test and step 3.
While building, the app may be broken: say so, and do not present it as a result until step 3 passes.
