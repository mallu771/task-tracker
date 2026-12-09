# Centralized Task Tracker

Jira-style tracker where task types, states and transition forms are configured through templates.

**Stack:** React (Vite), JavaScript, Tailwind CSS + shadcn/ui components, Node.js (Express),
GraphQL (Apollo Server), REST API, PostgreSQL, GitHub repository link (REST).

## Run locally

```bash
# 1. Database (or use your own PostgreSQL and edit server/.env)
docker compose up -d

# 2. Server
cd server
cp .env.example .env
npm install
npm run db:init        # creates tables + seeds admin, roles, DEMO project, Bug template
npm run dev            # GraphQL http://localhost:4000/graphql  REST http://localhost:4000/api

# 3. Client (new terminal)
cd client
npm install
npm run dev            # http://localhost:5173
```

Login: `admin@example.com` / `Admin@123`

## How it works

- **Templates** define a task type: states (New, Assigned, Progress, Hold, Review, Finish)
  and layouts. A layout is a form for one transition (from state -> end state).
- **Create a task** (+New): pick project and template. The task starts in the initial state.
- **Move a task**: the task page lists `availableTransitions` for the current state. Submitting
  that form calls `transitionTask`, which runs the `apply_transition()` SQL function. It checks the
  from-state, moves the task, saves history and locks the task when the end state is final.
- **Dashboard**: pie chart (tasks by state) and bar chart (tasks per user).
- **Git link**: set Git username/org and repository name on a project. The task page calls
  `GET /api/tasks/:id/development` and shows commits, PRs and branches that mention the task key
  (for example `DEMO-12`). Set `GITHUB_TOKEN` in `server/.env` for private repos or higher limits.

## REST API (Bearer token)

| Method | Path | Purpose |
|---|---|---|
| GET | /api/health | Health check |
| POST | /api/auth/login | `{email, password}` -> `{token, user}` |
| GET | /api/projects/:id/git/commits | Latest commits of the linked repo |
| GET | /api/projects/:id/git/pulls | Latest pull requests |
| GET | /api/tasks/:id/development | Commits and PRs mentioning the task key |

## Structure

```
server/  db/schema.sql  src/{index,schema,resolvers,rest,db,auth,initdb}.js
client/  src/{pages,components/ui,lib}
```

## Not built yet

- Per-role permission on each transition (add a `role_transitions` table and check it in `transitionTask`).
- UI for members, roles and versions (GraphQL mutations `addMember`, `createRole`, `createVersion` exist).
- Edit screens for users, projects and templates (create only for now).
