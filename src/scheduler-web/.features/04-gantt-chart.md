# 04. Gantt chart

**Status:** Done for one worker
**PRD:** F5, F6

## Purpose
Shows when each job ran and when it waited.

## Behaviour
- One row per job, with time in ticks along the bottom.
- Solid bars have run, faded bars are still to come, and thin lines show time from arrival to completion when the job was not running.
- A vertical line marks the current tick.
- Hovering over a bar shows its exact ticks and worker.
- Screen readers get the schedule as a text list.

## Scenarios
- **Given** a run of 30 ticks, **when** the current tick is 12, **then** work before 12 is solid and later work is faded.
- **Given** several charts with the same `span`, **when** they are shown together, **then** their time axes line up.

## Code
| File | Role |
|---|---|
| [gantt.ts](../src/app/gantt/gantt.ts) | Rows, positions and axis steps |
| [gantt.html](../src/app/gantt/gantt.html) | SVG drawing |

Inputs: `jobs`, `segments`, `tick`, and optional `span`.

## Data structures and algorithms
- A tick becomes a percentage of the total time, so the chart resizes without extra code.
- `tickStep` picks axis steps of 1, 2 or 5 times a power of ten, giving about eight gaps at most.
- Rows filter the segments once per job: O(jobs × segments). Grouping segments in a `Map` by job would make it O(jobs + segments) if large runs become slow.

## Tests
[app.spec.ts](../src/app/app.spec.ts): axis steps and number of bars.

## Limitations
- Six colours repeat after the sixth job; row labels still identify each job.
- The worker appears only in the hover text.

## Ways to extend
- Group rows by worker
- Show dependencies as arrows
- Zoom for long runs
