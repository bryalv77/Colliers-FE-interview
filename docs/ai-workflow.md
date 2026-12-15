# AI workflow

How to build a new task in this repo with an AI assistant, and why the setup looks like this.

## Use it

1. In any AI tool: "Read `.agents/skills/implement-task/SKILL.md` and implement: <ticket>".
2. Read the spec it writes in `docs/features/`. Correct it, then approve it. This is the cheapest moment to fix a mistake.
3. Review the diff, and try the app yourself.

To review a pull request: "Read `.agents/reviewer.md` and review this diff".

The spec always has a UI standards table. Read it first: it is where the things nobody asked for, but every user expects, get decided.

## What each piece is for

| Piece | Job | Why it is separate |
| --- | --- | --- |
| `AGENTS.md` | What is always true: commands, structure, rules | Loaded in every session, so it stays short and points elsewhere |
| `CLAUDE.md` | Imports `AGENTS.md` | One source of truth for every tool |
| `.agents/*.md` (roles) | How to plan, build, test and review | Loaded one at a time. Whoever verifies follows different instructions from whoever builds |
| `implement-task` skill | The order of the steps and where a person approves | Nobody has to remember the prompts |
| `typescript-best-practices` skill | How we write TypeScript | Only loaded when there is TypeScript to write |
| `ui-standards` skill | The UX every screen needs, asked for or not | A ticket says what is special; this says what is always true |
| `code-standards` skill | SOLID in React terms, few comments | "Use SOLID" alone is too vague to follow or review; each line here can be checked in a diff |
| `docs/features/*.md` (specs) | What we agreed to build | Outlives the chat; tests and review are checked against it |
| `docs/decisions.md` | Why we chose this, and what we gave up | Stops people and AI from reopening settled choices |
| ESLint, TypeScript, tests (`pnpm check`) | Proof | Instructions guide, checks enforce |

## Keep it healthy

- A rule that can be linted goes in ESLint, not in `AGENTS.md`.
- Add a rule after a real mistake, not in advance. Remove rules nobody needs.
- A new skill needs a task that repeats and that the AI gets wrong without it.
