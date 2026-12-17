# Smart Task Scheduler

A web app that shows how CPU scheduling algorithms work. Run the same jobs through different algorithms, watch them tick by tick, and compare how long each job waits.

It is a simulator: jobs have a duration in ticks and do not run real code.

> **Status: in progress.** The Angular frontend works with recorded sample results. The C# scheduling engine, API and database are planned and not built yet.

## Features

- **Four algorithms:** First Come First Served, Shortest Job First, Round Robin and Weighted Round Robin
- **Animated playback:** play, pause, step one tick at a time or change the speed
- **Live job states:** jobs move from Waiting to Running to Done
- **Comparison:** all four algorithms side by side, with the shortest average wait marked
- **Job editor** with validation, light and dark themes, and a phone layout

Custom jobs can be created, but only the two built-in samples have results until the engine is connected.

## Built with

| Part | Technology | Status |
|---|---|---|
| Frontend | Angular 22, TypeScript, signals, SVG charts | Working |
| Frontend tests | Vitest | Working |
| Engine and API | C#, ASP.NET Core, .NET 10 | Planned |
| Live updates | SignalR | Planned |
| Database | PostgreSQL, Entity Framework Core | Planned |

## Run it locally

You need [Git](https://git-scm.com) and [Node.js](https://nodejs.org) 24.15 or later (version 25 is not supported).

```bash
git clone https://github.com/Deeyaanesh/smart-task-schedule.git
cd smart-task-schedule/src/scheduler-web
npm install
npm start
```

Then open http://localhost:4200.

## Commands

Run these in `src/scheduler-web`.

| Command | What it does |
|---|---|
| `npm start` | Runs the app and reloads on changes |
| `npm test` | Runs the tests |
| `npm run build` | Creates a production build |
| `npm run lint` | Checks the whole project |

## Lint checks

`npm install` sets up a Git hook that checks the staged files on every commit. Any error or warning stops the commit.

| Files | Checked by |
|---|---|
| `.ts`, `.html`, `.json` | ESLint with Angular, accessibility and JSON rules |
| `.css`, `.scss` | Stylelint |

Installed packages, build output and `package-lock.json` are skipped.

## Project structure

```text
docs/PRD.md              What the finished product should do
src/scheduler-web/       Angular app
  .features/             What each built feature does today
  src/app/core/          Data models, state, playback and sample results
  src/app/schedule-view/ Schedule screen
  src/app/compare-view/  Compare screen
```

## Documentation

- [Product requirements](docs/PRD.md)
- [Feature files](src/scheduler-web/.features/README.md)

## Roadmap

1. Scheduling engine in C#, using a min-heap, queues and topological sort
2. ASP.NET Core API, database and online deployment
3. Dependency graph
4. Live runs with SignalR
5. Resource conflict detection
6. Accounts
