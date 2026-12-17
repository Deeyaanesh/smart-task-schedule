# 05. Playback

**Status:** Partial. Runs in the browser; the PRD moves control to the server with SignalR.
**PRD:** F5

## Purpose
Lets the user watch and step through a run to see why each job ran when it did.

## Behaviour
- Play, pause, replay, move one tick back or forward, and drag to any tick.
- Speeds: 0.5×, 1×, 2× and 4×.
- A new result plays automatically from tick 0.
- Dragging or stepping pauses playback.
- If the device asks for reduced motion, the finished run is shown instead of playing automatically.

## Scenarios
- **Given** tick 3.4, **when** the user steps forward, **then** playback pauses at tick 4.
- **Given** a finished run, **when** play is selected, **then** it starts again from tick 0.
- **Given** the last tick, **when** the user steps forward, **then** it stays there.

## Code
| File | Role |
|---|---|
| [playback.ts](../src/app/core/playback.ts) | The clock |
| [player.ts](../src/app/shared/player.ts) | Controls |

Each screen provides its own `Playback`, so leaving a screen stops its clock.

## Data structures and algorithms
The clock adds the real time since the last frame, so speed does not depend on the screen's refresh rate. At 1× it moves at least 2 ticks per second, or faster on long runs so that they take about 15 seconds.

## Tests
[playback.spec.ts](../src/app/core/playback.spec.ts): start, step, limits and replay.

## Limitations
- Browsers pause the animation in background tabs.
- Two tabs do not stay in step.

## Ways to extend
- Receive the tick and events from SignalR
- Keyboard shortcuts
