import { Component, computed, inject } from '@angular/core';
import { Playback } from '../core/playback';
import { Icon } from './icon';

@Component({
  selector: 'app-player',
  imports: [Icon],
  template: `
    <button
      type="button"
      class="primary"
      [attr.aria-label]="playback.playing() ? 'Pause' : playback.finished() ? 'Replay' : 'Play'"
      (click)="playback.toggle()"
    >
      <app-icon [name]="playback.playing() ? 'pause' : playback.finished() ? 'restart' : 'play'" />
    </button>
    <button
      type="button"
      class="icon"
      aria-label="Back one tick"
      title="Back one tick"
      [disabled]="playback.tick() === 0"
      (click)="playback.step(-1)"
    >
      <app-icon name="back" />
    </button>
    <button
      type="button"
      class="icon"
      aria-label="Forward one tick"
      title="Forward one tick"
      [disabled]="playback.finished()"
      (click)="playback.step(1)"
    >
      <app-icon name="forward" />
    </button>
    <input
      type="range"
      min="0"
      step="1"
      aria-label="Time"
      [max]="playback.end()"
      [value]="tick()"
      [attr.aria-valuetext]="'Tick ' + tick() + ' of ' + playback.end()"
      (input)="seek($event)"
    />
    <output>Tick {{ tick() }} / {{ playback.end() }}</output>
    <select aria-label="Speed" (change)="setSpeed($event)">
      @for (speed of speeds; track speed) {
        <option [value]="speed" [selected]="speed === playback.speed()">{{ speed }}×</option>
      }
    </select>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.25rem 0.5rem;
    }
    button.primary {
      width: 2.25rem;
      padding: 0;
    }
    input {
      flex: 1 1 8rem;
      min-width: 0;
      accent-color: var(--primary);
    }
    output {
      min-width: 6.5rem;
      text-align: right;
      font-variant-numeric: tabular-nums;
    }
    select {
      width: auto;
    }
  `,
})
export class Player {
  protected readonly playback = inject(Playback);
  protected readonly speeds = [0.5, 1, 2, 4];
  protected readonly tick = computed(() => Math.floor(this.playback.tick()));

  protected seek(event: Event): void {
    this.playback.seek((event.target as HTMLInputElement).valueAsNumber);
  }

  protected setSpeed(event: Event): void {
    this.playback.speed.set(Number((event.target as HTMLSelectElement).value));
  }
}
