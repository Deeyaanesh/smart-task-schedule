# 07. Compare algorithms

**Status:** Partial. Uses recorded sample results.
**PRD:** F6

## Purpose
Shows how different algorithms handle exactly the same jobs.

## Behaviour
- All four algorithms play together on one time scale with one set of controls.
- The user can change the sample or the quantum; results update automatically.
- A table compares the metrics and marks the shortest average wait. Ties are all marked.
- Algorithms without a result are named below the table.
- Jobs and quantum are shared with the Schedule screen.

## Scenarios
- **Given** "Long job first", **when** Compare opens, **then** four charts appear and SJF is marked as the shortest wait.
- **Given** a quantum of 3, **when** results update, **then** only FCFS and SJF appear and the others are named as missing.

## Code
| File | Role |
|---|---|
| [compare-view.ts](../src/app/compare-view/compare-view.ts) | Screen, shared time scale and best result |
| [workspace-store.ts](../src/app/core/workspace-store.ts) | `compare`, `comparison` |

## Data structures and algorithms
The store requests all four runs together with `forkJoin`. An algorithm that fails becomes a missing result, so it does not stop the others.

## Tests
[app.spec.ts](../src/app/app.spec.ts): four results with the best one marked, and missing results.

## Limitations
- The user cannot choose which algorithms to compare; the PRD allows 2 to 4.
- Any failure is reported as a missing sample result. Change this when the real API is connected.

## Ways to extend
- Use the PRD's `/comparisons` endpoint for one request instead of four
- Delay requests while the user types a quantum
- Compare the same algorithm at different quantums
