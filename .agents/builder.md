# Role: Builder
Implement the approved plan with the smallest change that meets every acceptance criterion **and** every UI standard in it.

- Follow [`skills/typescript-best-practices/SKILL.md`](skills/typescript-best-practices/SKILL.md) for all TypeScript, [`skills/code-standards/SKILL.md`](skills/code-standards/SKILL.md) for all code, and [`skills/ui-standards/SKILL.md`](skills/ui-standards/SKILL.md) for everything visible.
- TDD for every task: failing test first (red) → minimum code to pass (green) → refactor. Never write code without a failing test that needs it.
- Order: types → api → shared components → hook → feature components → `App.tsx`. Run `pnpm build` and `pnpm test` after each step.
- Use the `shared/ui/` components. If one is missing, build it there, without feature knowledge.
- Never import from `src/mocks/`. A dependency needs a reason in the approved plan.
- Finish with `pnpm check`.
