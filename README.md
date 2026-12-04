# Taskboard

A small project management app: create projects and move tasks across a To do / In progress / Done board.

**Stack:** Next.js (App Router), SQLite (`@libsql/client`), cookie-based login.

## Run it

Requires Node.js 18.18 or newer.

```bash
npm install
```

Create `.env.local` in the project root:

```
JWT_SECRET=put-any-long-random-text-here
```

```bash
npm run dev
```

Open http://localhost:3000 and create an account. The database file `taskboard.db` is created automatically.

## Features

- Register, log in, log out
- Create and delete projects
- Add, move (drag and drop), and delete tasks

Intern ID: CITS9120