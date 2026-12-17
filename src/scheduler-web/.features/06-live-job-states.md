# 06. Live job states

**Status:** Partial. Worked out in the browser from a finished result.
**PRD:** F5

## Purpose
Shows what every job is doing at the current tick.

## Behaviour
- Columns show Waiting, Running and Done, with a count and each job's progress, such as `4/6`.
- A Not arrived column appears only if a job arrives after tick 0.
- The jobs table shows the same states as badges.
- Within a column, jobs stay in list order. This is **not** the scheduler's queue order.

| State | Rule at tick `t` |
|---|---|
| Done | Every segment has ended |
| Running | A segment has `start <= t < end` |
| Not arrived | `t` is before arrival |
| Waiting | None of the above |

The rules are checked from top to bottom.

## Scenarios
- **Given** a segment `[0, 2)`, **when** the tick is exactly 2, **then** that job is no longer running.
- **Given** a job that arrives at tick 1, **when** the tick is 0, **then** it is Not arrived.

## Code
| File | Role |
|---|---|
| [job-progress.ts](../src/app/core/job-progress.ts) | `progressAt` |
| [schedule-view.ts](../src/app/schedule-view/schedule-view.ts) | Groups jobs into columns |

## Data structures and algorithms
`progressAt` is a pure function: the same jobs, segments and tick always give the same states. It checks the segments once per job, so it is O(jobs × segments) per frame.

## Tests
[job-progress.spec.ts](../src/app/core/job-progress.spec.ts): every state, including exact start and end ticks.

## Limitations
The real queue order is not part of the result data.

## Ways to extend
- Have the engine return queue order, then show it
- Add a Blocked state for unfinished dependencies or busy resources
