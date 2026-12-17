# Features

One file per feature that exists in the code. The [PRD](../../../docs/PRD.md) says what the product should become; these files say what it does today.

## Implemented (frontend)

| # | Feature | PRD | Status |
|---|---|---|---|
| 01 | [Job management](01-job-management.md) | F2 | Partial: no dragging, not saved |
| 02 | [Sample workloads](02-sample-workloads.md) | F2 | Partial: 2 samples |
| 03 | [Run a schedule](03-run-schedule.md) | F5 | Partial: fixed sample results, no engine |
| 04 | [Gantt chart](04-gantt-chart.md) | F5, F6 | Done for one worker |
| 05 | [Playback](05-playback.md) | F5 | Partial: browser only |
| 06 | [Live job states](06-live-job-states.md) | F5 | Partial: browser only |
| 07 | [Compare algorithms](07-compare-algorithms.md) | F6 | Partial: fixed sample results |
| 08 | [App layout and theme](08-app-layout-and-theme.md) | none | Done |

## Not implemented

- Scheduling engine in C#: heap, FCFS, SJF, Round Robin, Weighted Round Robin
- ASP.NET Core API and PostgreSQL database
- Accounts and demo workspaces (F1)
- Dependency graph (F3)
- Resources and conflict detection (F4)
- Server-controlled live runs with SignalR (F5)
- More than one worker, SJF aging, deployment

## How the parts connect

```text
Schedule screen ─┐
                 ├─ WorkspaceStore ── ScheduleApi ── SampleScheduleApi (now)
Compare screen ──┘   jobs, settings,                 HTTP version (later)
      │              results
      ├─ Playback    the current tick
      ├─ Gantt       draws segments at that tick
      └─ progressAt  each job's state at that tick
```

The frontend never schedules jobs. It only displays results from `ScheduleApi`.

## Adding a feature

1. Copy [_template.md](_template.md) to the next number and write the behaviour and scenarios first.
2. Build it and test the scenarios.
3. Update the file to match what was built, then update the table above.
