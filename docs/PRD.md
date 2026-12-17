# Smart Task Scheduler: PRD

## 1. Summary

A web app where users define jobs, dependencies and shared resources, then run them through different scheduling algorithms and compare the results. Runs play back live as a Gantt chart and a dependency graph.

**Goal:** a deployed portfolio project that shows heaps, graphs and interval algorithms solving a visible problem.

**It is a simulator.** Jobs have a duration in ticks; they do not execute real code. This keeps results repeatable and testable, makes public access safe, and fits free hosting. Describe it as a simulator on a resume, too.

### Out of scope for version 1
- Running user code or real background jobs
- Multiple servers or distributed workers
- Teams and shared workspaces
- AI features

## 2. Stack

| Part | Choice |
|---|---|
| Frontend | Angular (current stable), TypeScript, Angular CDK drag and drop |
| Charts | SVG Gantt chart built in Angular; a graph layout library for the DAG |
| Backend | ASP.NET Core Web API, .NET 10 |
| Live updates | SignalR |
| Database | PostgreSQL (Neon) with Entity Framework Core |
| Login | ASP.NET Core Identity, secure cookies |
| Tests | xUnit, Playwright |
| Hosting | One Docker container on Render; the API serves the built Angular files |

### Solution layout

```text
src/
  Scheduler.Core/    Algorithms only. No database, web or clock access.
  Scheduler.Api/     Controllers, SignalR hub, EF Core, login
  scheduler-web/     Angular app
tests/
  Scheduler.Core.Tests/
  Scheduler.Api.Tests/
  e2e/
```

`Scheduler.Core` must stay free of other dependencies so that every algorithm can be unit tested on its own.

## 3. Concepts

| Term | Meaning |
|---|---|
| Tick | One unit of simulated time |
| Job | Name, arrival tick, duration, weight, dependencies, resource needs |
| Worker | A simulated CPU; runs one job at a time |
| Resource | Something shared with limited units, such as "GPU, capacity 2" |
| Ready | The job has arrived and all its dependencies have finished |
| Run | One simulation of a workspace with a chosen algorithm and settings |
| Segment | A job running on one worker from a start tick to an end tick |

All time ranges are half-open, `[start, end)`. A job ending at tick 8 does not overlap one starting at tick 8.

## 4. Scheduling rules

### Algorithms

| Algorithm | Behaviour | Data structure |
|---|---|---|
| FCFS | Earliest ready first; runs to completion | FIFO queue |
| SJF | Shortest duration first; runs to completion (non-preemptive) | Min-heap |
| Round Robin | Each turn lasts up to `quantum` ticks, then the job goes to the back | FIFO queue |
| Weighted Round Robin | Each turn lasts up to `quantum * weight` ticks | FIFO queue |

The heap belongs in SJF and in the simulation's event queue (next arrival or completion). FCFS and Round Robin only need a queue.

### Rules shared by all algorithms
1. Ties are broken by ready tick, then by job creation order. The same input always gives the same output.
2. At any tick: finish jobs, release resources, add newly ready jobs, re-queue jobs whose turn ended, then assign workers.
3. A job takes all its resources together at its first start and holds them until it finishes. It never holds some while waiting for others, which prevents deadlock.
4. If the next job cannot get its resources, it keeps its place and the scheduler tries the next one. A job with large needs may therefore wait a long time; this is an accepted version 1 limitation.
5. A job needing more units than a resource's total capacity is rejected before the run.

### SJF aging (optional setting)
Plain SJF can starve long jobs. With aging, order by `duration - rate * timeWaiting`.

Because every waiting job ages at the same rate, the order is the same as sorting by `duration + rate * readyTick`. That key never changes, so the heap does not need rebuilding.

### Heap
Write a binary `MinHeap` by hand and test it with random inputs against sorted results. .NET's built-in `PriorityQueue` does not guarantee order for equal priorities, so the tie-breakers must be part of the key either way.

## 5. Dependencies

- Store dependencies as directed edges: prerequisite → dependent.
- When adding an edge, search from the dependent. If the prerequisite is reachable, reject the edge and return the cycle path.
- Before a run, use Kahn's algorithm for topological sort. This also catches cycles in imported data.
- Compute the critical path: the longest duration chain through the DAG. Show it on the graph.

## 6. Conflict detection

Each job requests the window `[arrival, arrival + duration)` for its resources. This check happens on the plan, before a run.

- For each resource, sort window starts and ends, then sweep through time adding and subtracting units.
- Process ends before starts at the same tick.
- Where use exceeds capacity, report the resource, the time range and the jobs involved.
- Suggest the earliest later arrival at which the chosen job fits.

Conflicts are warnings, not errors. If the user runs anyway, the engine makes jobs wait for resources.

## 7. Metrics

| Metric | Definition |
|---|---|
| Turnaround | completion - arrival |
| Dependency delay | ready tick - arrival |
| Queue wait | completion - ready tick - duration |
| Response | first start - arrival |
| Makespan | last completion - earliest arrival |
| Worker utilization | busy worker ticks / (workers * makespan) |

Show averages per run, and the maximum queue wait to reveal starvation.

## 8. Features and acceptance criteria

### F1. Account and demo
- Visitors can open a demo workspace without signing up.
- Each visitor gets their own demo copy; it is deleted after 24 hours.
- Users can sign up, log in and log out.
- Users cannot read or change another user's data.

### F2. Job editor
- Add, edit, delete and drag jobs to change their arrival on a timeline.
- Everything possible by dragging is also possible through a form.
- Invalid values show an error beside the field.
- Sample workloads load in one click: "Long job first", "Build pipeline" and "Resource clash".

### F3. Dependency graph
- Draw a connection between two jobs to add a dependency.
- A connection that makes a cycle is rejected, with the cycle named.
- The critical path is highlighted.

### F4. Conflict detection
- Conflicts appear on the timeline after an edit.
- Each shows the resource, time range and jobs, with a suggested new arrival.

### F5. Live run
- Choose algorithm, worker count and quantum, then start.
- The Gantt chart, job states and graph colours update together.
- Pause, resume and change speed.
- A refreshed or second browser tab shows the current state.

### F6. Compare algorithms
- Run 2-4 algorithms on the same jobs.
- Show Gantt charts stacked on one time scale, with metrics in a table.

## 9. Database

| Table | Main columns |
|---|---|
| Users | Managed by ASP.NET Core Identity |
| Workspaces | id, owner_id (nullable for demo), demo_token_hash, name, expires_at |
| Jobs | id, workspace_id, name, arrival_tick, duration_ticks, weight, created_order |
| JobDependencies | prerequisite_id, dependent_id (composite key) |
| Resources | id, workspace_id, name, capacity |
| JobResources | job_id, resource_id, units (composite key) |
| Runs | id, workspace_id, algorithm, workers, quantum, aging_rate, input_snapshot (jsonb), metrics (jsonb), status, created_at |
| RunSegments | id, run_id, job_key, worker_index, start_tick, end_tick |

A run stores a snapshot of its input, so later edits do not change old results. `job_key` refers to the job in that snapshot.

## 10. API

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/register`, `/login`, `/logout` | Accounts |
| POST | `/api/demo` | Create a demo workspace |
| GET, POST | `/api/workspaces` | List, create |
| GET, PUT, DELETE | `/api/workspaces/{id}` | Read, rename, delete |
| POST | `/api/workspaces/{id}/jobs` | Add a job |
| PUT, DELETE | `/api/workspaces/{id}/jobs/{jobId}` | Change, delete |
| POST | `/api/workspaces/{id}/dependencies` | Add; returns 409 with the path on a cycle |
| DELETE | `/api/workspaces/{id}/dependencies/{fromId}/{toId}` | Remove |
| POST | `/api/workspaces/{id}/resources` | Add a resource |
| PUT, DELETE | `/api/workspaces/{id}/resources/{resourceId}` | Change, delete |
| GET | `/api/workspaces/{id}/conflicts` | Conflicts and suggestions |
| POST | `/api/workspaces/{id}/runs` | Start a run |
| POST | `/api/workspaces/{id}/comparisons` | Run several algorithms |
| GET | `/api/runs/{id}` | Result and segments |

### SignalR hub: `/hubs/runs`
- Client to server: `JoinRun`, `Pause`, `Resume`, `SetSpeed`
- Server to client: `RunState` (full state on joining), `RunEvent` (job ready, started, paused, completed), `RunFinished`

The engine calculates the full result immediately and saves it. A background service then plays its events back at the chosen speed. If the server restarts, playback ends but the saved result remains available.

## 11. Limits and security

- Per workspace: 200 jobs, 1,000 dependencies, 20 resources.
- Per run: 16 workers; total job duration of 10,000 ticks.
- Arrival ticks: 0-10,000. Duration, weight and quantum: at least 1.
- Check ownership on every API call and when joining a run through SignalR.
- Rate limit login, demo creation and runs.
- Protect cookie-based requests against CSRF.
- Keep secrets in environment variables, never in Git.

## 12. Required algorithm tests

One worker, no dependencies or resources, all jobs arriving at tick 0 in the order listed.

| Case | Jobs (duration) | Expected average queue wait |
|---|---|---|
| FCFS | A 24, B 3, C 3 | 17 |
| SJF | A 24, B 3, C 3 | 3 |
| Round Robin, quantum 4 | A 24, B 3, C 3 | 5.67 |
| Weighted RR, quantum 2 | A 6 (weight 2), B 4 (weight 1), C 2 (weight 1) | 6 |

Weighted RR expected order: A 0-4, B 4-6, C 6-8, A 8-10, B 10-12.

Conflict case, capacity 1: A `[0,5)`, B `[3,8)`, C `[8,10)`. Expect one conflict, between A and B, over `[3,5)`.

Also test with randomly generated workloads that:
- every job runs for exactly its duration
- no worker runs two jobs at once
- no job starts before its dependencies finish
- resource use never exceeds capacity
- the same input gives the same output

## 13. Build phases

Each phase ends with passing tests and a commit.

| Phase | Build | Done when |
|---|---|---|
| 1. Engine | Heap, four algorithms, dependencies, resources, metrics | All section 12 scheduling tests pass |
| 2. First release | Database, demo workspace, job form, run API, static Gantt chart, Docker, deployment | A stranger can open the link and run a simulation |
| 3. Graph | DAG view, cycle rejection, critical path | F3 criteria pass |
| 4. Live | SignalR playback, pause, speed | F5 criteria pass |
| 5. Conflicts and compare | Interval sweep, suggestions, comparison view | F4 and F6 criteria pass |
| 6. Finish | Accounts, drag and drop, aging, Playwright tests, README, demo video | All criteria pass |

Deploying in phase 2 finds hosting problems early and gives you a working link from then on.

## 14. Interview preparation

Be ready to explain:
- Why SJF uses a heap while FCFS and Round Robin use a queue
- Why SJF can starve jobs, and why the aging key never needs updating
- How Kahn's algorithm detects a cycle
- Why taking all resources at once prevents deadlock
- Why a sweep beats comparing every pair of intervals
- How the design would change for real jobs on several servers: durable queue, worker leases, retries and idempotency
