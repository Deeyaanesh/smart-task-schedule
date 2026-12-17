# 02. Sample workloads

**Status:** Partial
**PRD:** F2

## Purpose
Gives a visitor something meaningful to run in one click. The recorded results also act as expected answers for the C# engine.

## Behaviour
Choosing a sample replaces the current jobs and settings without confirmation. On the Schedule screen it also runs immediately.

| Sample | Jobs: duration (weight) | Algorithm | Quantum |
|---|---|---|---|
| Long job first | A 24 (1), B 3 (1), C 3 (1) | FCFS | 4 |
| Weighted turns | A 6 (2), B 4 (1), C 2 (1) | Weighted Round Robin | 2 |

All jobs arrive at tick 0.

### Expected average queue wait

| Sample | FCFS | SJF | Round Robin | Weighted RR |
|---|---|---|---|---|
| Long job first | 17 | 3 | 5.67 | 5.67 |
| Weighted turns | 5.33 | 2.67 | 5.33 | 6 |

## Scenarios
- **Given** the Schedule screen, **when** "Weighted turns" is chosen, **then** its jobs and quantum load and the run appears.
- **Given** a loaded sample, **when** a job is edited, **then** the title becomes "Custom jobs".

## Code
| File | Role |
|---|---|
| [samples.ts](../src/app/core/samples.ts) | Jobs, settings and recorded results |
| [workspace-store.ts](../src/app/core/workspace-store.ts) | `loadSample`, `sample` |

## Data structures and algorithms
Each recorded run is a list of segments: job, worker, start and end. Ranges are half-open, so `[0, 4)` and `[4, 6)` touch without overlapping.

## Tests
[samples.spec.ts](../src/app/core/samples.spec.ts) checks that every job runs for its full duration, that there are no gaps or overlaps, and that the metrics match the segments. It does not check that the order follows the algorithm; the orders were worked out by hand.

## Limitations
The PRD's "Build pipeline" and "Resource clash" samples need dependencies and resources, which do not exist yet.

## Ways to extend
- A sample with different arrival times
- A sample that shows starvation under SJF
