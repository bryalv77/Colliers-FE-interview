# Frontend Technical Interview — User Manager

Welcome! This repository is the starting point for your frontend technical interview.

The goal of this interview is to assess **how effectively you use AI tools in a realistic frontend engineering workflow**—from setting up your workspace and guiding an AI assistant to reviewing generated code and reasoning through architectural trade-offs.

---

## How the Interview Works

### Before the Interview (Preparation)

You are encouraged to prepare this repository locally on your machine before the interview day using your preferred AI tool.

- **Full freedom to customize:** You may add, edit, or refactor any code in this repository before the session. Feel free to install libraries or tooling you prefer (e.g., routing, styling, testing, data fetching, state management, formatting/linting) and to add, edit, or organize AI configuration files, rules, or skills so the project works the way you like.
- **No need to pre-build features:** You do not need to guess or pre-implement application features ahead of time—just prepare a clean, comfortable workspace where you can move fast and work effectively.
- **One guardrail:** Please keep the existing Mock Service Worker (MSW) mock API endpoints (`GET /users` and `GET /users/:id`) working so the live tasks run smoothly.

### On the Day of the Interview (Live Session)

During the live session, you will work locally on your machine and share your screen (showing your code editor, browser, and AI workflow so we can follow your thought process).

- **AI tooling:** Use whichever AI tool you prefer while preparing beforehand. For the live session itself, we will provide access and details for the AI tool you will use on interview day.
- **Session structure:**
  1. **Live AI-assisted coding tasks:** You will implement a couple of practical tasks on top of this repository using AI, followed by discussions around your implementation choices and trade-offs.
  2. **Pull request review:** You will review a pull request and share your feedback.
  3. **System design discussion:** A short architecture and system design conversation.

---

## What We're Looking For

- **AI workflow & prompting maturity:** How you structure context, guide the AI, iterate on prompts, and manage your workflow.
- **Critical review & verification:** How carefully you inspect, test, and refine AI-generated output rather than accepting it blindly.
- **Engineering judgment & code quality:** TypeScript rigor, component structure, state/data-fetching patterns, error handling, and maintainability.
- **Architecture & trade-off reasoning:** How clearly you explain your design decisions, alternatives, and scalability considerations.

---

## Project Overview & Structure

This starter application (**User Manager**) is built with:

- **React 19** + **TypeScript**
- **Vite** for development and bundling
- **ESLint** for linting
- **Mock Service Worker (MSW)** for in-browser API mocking
- **Plain CSS** for base styling

### Directory Structure

```text
.
├── .agents/
│   └── skills/
│       └── typescript-best-practices/
│           └── SKILL.md       # Project TypeScript skill instructions
├── AGENTS.md                  # Repository overview and agent guidelines
├── public/
│   ├── favicon.svg
│   ├── icons.svg
│   └── mockServiceWorker.js   # MSW service worker script
├── src/
│   ├── mocks/
│   │   ├── browser.ts         # MSW browser worker setup
│   │   ├── handlers.ts        # Mock HTTP handlers (/users, /users/:id)
│   │   └── users.ts           # Mock dataset and types (100 users)
│   ├── App.tsx                # Root application shell
│   ├── index.css              # Base styles and CSS variables
│   └── main.tsx               # App entry point (starts MSW before rendering)
├── eslint.config.js           # ESLint configuration
├── index.html                 # HTML entry template
├── package.json               # Scripts and dependencies
├── pnpm-lock.yaml             # Lockfile
├── tsconfig.json              # Root TypeScript project references
├── tsconfig.app.json          # App TypeScript compiler config
├── tsconfig.node.json         # Node/Vite TypeScript compiler config
└── vite.config.ts             # Vite configuration
```

---

## Mock API Reference

MSW is started automatically in `src/main.tsx` before the React app mounts, intercepting requests directly in the browser without needing a separate backend server.

### Endpoints

| Method | Path | Description | Responses |
| --- | --- | --- | --- |
| `GET` | `/users` | Returns all mocked users (100 items) | `200 OK` — JSON array of `MockUser` |
| `GET` | `/users/:id` | Returns a single user by numeric `id` (`1`–`100`) | `200 OK` — `MockUser`<br>`404 Not Found` — `{ "message": "User not found" }` |

### User Shape (`MockUser`)

```ts
export type UserRole = 'Admin' | 'Manager' | 'Editor' | 'Viewer'

export interface MockUser {
  id: number
  name: string
  surname: string
  email: string
  birthdate: string // YYYY-MM-DD
  role: UserRole
}
```

Example payload:

```json
{
  "id": 1,
  "name": "Alice",
  "surname": "Alvarez",
  "email": "alice.alvarez@example.com",
  "birthdate": "1965-01-01",
  "role": "Manager"
}
```

---

## Getting Started

### Prerequisites

- **Node.js** (LTS recommended)
- **pnpm** (the repository uses `pnpm-lock.yaml`; `npm` also works if you prefer)

### Available Scripts

Install dependencies and start the development server:

```bash
pnpm install
pnpm dev
```

Other useful commands:

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Vite development server |
| `pnpm build` | Type-check (`tsc -b`) and build for production |
| `pnpm lint` | Run ESLint across the repository |
| `pnpm preview` | Preview the production build locally |

*(If using `npm`, substitute `npm install` / `npm run <script>`.)*

---

## Pre-Interview Checklist

Before joining the interview call, make sure:

- [ ] Dependencies are installed and `pnpm dev` starts the app cleanly in your browser.
- [ ] The MSW mock endpoints (`GET /users` and `GET /users/:id`) are still active and returning data.
- [ ] Any libraries, tests, formatting/linting rules, or AI configurations you added work as expected (`pnpm build` and `pnpm lint` pass).
- [ ] You are ready to share your screen showing your editor, browser, and AI workflow.
