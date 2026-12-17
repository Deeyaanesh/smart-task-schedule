import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';

/** Moves a clock through a finished run. It only replays results; it never schedules. */
@Injectable()
export class Playback {
  private readonly clock = signal(0);
  private readonly running = signal(false);
  private frame = 0;

  readonly end = signal(0);
  readonly speed = signal(1);
  readonly tick = this.clock.asReadonly();
  readonly playing = this.running.asReadonly();
  readonly finished = computed(() => this.clock() >= this.end());

  constructor() {
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.frame));
  }

  /** Plays a new run from the start, or shows it finished if the user prefers reduced motion. */
  load(end: number): void {
    this.pause();
    this.end.set(end);
    if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      this.clock.set(end);
    } else {
      this.clock.set(0);
      this.play();
    }
  }

  play(): void {
    if (this.running() || this.end() === 0) return;
    if (this.finished()) this.clock.set(0);
    this.running.set(true);

    let previous = performance.now();
    const advance = (now: number) => {
      // At least 2 ticks a second, and faster on long runs so 1x takes about 15 seconds.
      const ticksPerSecond = Math.max(2, this.end() / 15) * this.speed();
      const next = this.clock() + (Math.max(0, now - previous) / 1000) * ticksPerSecond;
      previous = now;
      this.clock.set(Math.min(next, this.end()));
      if (this.finished()) this.running.set(false);
      else this.frame = requestAnimationFrame(advance);
    };
    this.frame = requestAnimationFrame(advance);
  }

  pause(): void {
    cancelAnimationFrame(this.frame);
    this.running.set(false);
  }

  toggle(): void {
    if (this.running()) this.pause();
    else this.play();
  }

  seek(tick: number): void {
    this.pause();
    this.clock.set(Math.min(Math.max(tick, 0), this.end()));
  }

  step(direction: 1 | -1): void {
    const tick = this.clock();
    this.seek(direction === 1 ? Math.floor(tick) + 1 : Math.ceil(tick) - 1);
  }
}
