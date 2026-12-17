# 03. Run a schedule

**Status:** Partial. Results are recorded samples until the C# engine exists.
**PRD:** F5

## Purpose
Lets the user choose an algorithm, run the jobs and see how well it did.

## Behaviour
- Algorithms: First come, first served; Shortest job first; Round robin; Weighted round robin.
- Quantum appears only for the two round robin algorithms. It must be a whole number from 1 to 10,000.
- The Schedule screen opens with the first sample already run.
- Changing jobs or settings hides the old result until **Run** is selected.
- Jobs or settings with no recorded result show a message instead of a chart.

| Metric | Definition |
|---|---|
| Queue wait (average, longest) | Time spent ready but not running |
| Average turnaround | Completion minus arrival |
| Average response | First start minus arrival |
| Total time | Last completion minus earliest arrival |

## Scenarios
- **Given** an FCFS result, **when** SJF is selected, **then** the chart disappears until **Run** is selected.
- **Given** custom jobs, **when** they are run, **then** a message explains that no sample result exists.

## Code
| File | Role |
|---|---|
| [schedule-view.ts](../src/app/schedule-view/schedule-view.ts) | Screen |
| [workspace-store.ts](../src/app/core/workspace-store.ts) | `run`, `result`, `error` |
| [schedule-api.ts](../src/app/core/schedule-api.ts) | `ScheduleApi` contract and the sample version |
| [models.ts](../src/app/core/models.ts) | Request and result types |

## Data structures and algorithms
The store saves each result with a key made from its jobs and settings. A result is shown only while its key matches the current input, so a late response can never appear against the wrong jobs.

## Tests
[app.spec.ts](../src/app/app.spec.ts): first run, algorithm change, missing result.

## Limitations
One worker only. Worker count and worker utilization are not shown.

## Ways to extend
To connect the engine:
1. Build the C# endpoint to return the `RunResult` shape in `models.ts`, or map its response to that shape.
2. Add an `HttpScheduleApi` class that extends `ScheduleApi`.
3. Swap the provider in [app.config.ts](../src/app/app.config.ts) and add `provideHttpClient()`.
