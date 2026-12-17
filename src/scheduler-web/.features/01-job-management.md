# 01. Job management

**Status:** Partial
**PRD:** F2

## Purpose
Lets the user define the jobs to be scheduled.

## Behaviour
- The jobs table shows name, status, arrival, duration and weight.
- **Add job** and the edit button open the same form in a side panel.
- Delete removes a job immediately, without confirmation.
- A workspace holds up to 200 jobs; **Add job** is then disabled.

| Field | Rule |
|---|---|
| Name | Required, up to 40 characters, not only spaces; outer spaces are trimmed |
| Arrival | Whole number, 0 to 10,000 |
| Duration | Whole number, 1 to 10,000 |
| Weight | Whole number, 1 to 10,000 |

## Scenarios
- **Given** the form is open, **when** a valid job is saved, **then** it joins the table and the form closes.
- **Given** a duration of 1.5, **when** the form is saved, **then** an error appears and the form stays open.
- **Given** a visible result, **when** any job changes, **then** the old result is hidden.

## Code
| File | Role |
|---|---|
| [job-dialog.ts](../src/app/job-dialog/job-dialog.ts) | Form and validation |
| [schedule-view.html](../src/app/schedule-view/schedule-view.html) | Jobs table |
| [workspace-store.ts](../src/app/core/workspace-store.ts) | `addJob`, `updateJob`, `removeJob` |

## Data structures and algorithms
Jobs are an immutable array in a signal. Add, edit and delete copy the array, so each is O(n). With a limit of 200 jobs this is simple and fast enough. A new id is the highest existing id plus one.

## Tests
[app.spec.ts](../src/app/app.spec.ts): add, edit, delete, invalid duration.

## Limitations
- Jobs exist only in memory and are lost when the page reloads.
- The PRD's limit of 10,000 ticks in total is not checked.

## Ways to extend
- Save jobs through the API
- Drag jobs on a timeline to change arrival
- Undo for delete
