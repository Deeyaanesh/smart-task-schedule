import { DecimalPipe } from '@angular/common';
import { Component, computed, effect, inject, untracked } from '@angular/core';
import { Playback } from '../core/playback';
import { SAMPLES } from '../core/samples';
import { WorkspaceStore } from '../core/workspace-store';
import { Gantt } from '../gantt/gantt';
import { Player } from '../shared/player';

@Component({
  selector: 'app-compare-view',
  imports: [DecimalPipe, Gantt, Player],
  providers: [Playback],
  templateUrl: './compare-view.html',
  styleUrl: './compare-view.css',
})
export class CompareView {
  protected readonly store = inject(WorkspaceStore);
  protected readonly playback = inject(Playback);
  protected readonly samples = SAMPLES;

  protected readonly available = computed(() =>
    (this.store.comparison() ?? []).flatMap((run) =>
      run.result ? [{ ...run, result: run.result }] : [],
    ),
  );
  protected readonly missing = computed(() =>
    (this.store.comparison() ?? []).filter((run) => !run.result).map((run) => run.name),
  );
  protected readonly span = computed(() =>
    Math.max(0, ...this.available().flatMap((run) => run.result.segments.map((s) => s.end))),
  );
  protected readonly bestWait = computed(() =>
    Math.min(...this.available().map((run) => run.result.metrics.averageQueueWait)),
  );

  constructor() {
    effect(() => {
      this.store.jobs();
      this.store.settings();
      untracked(() => this.store.compare());
    });
    effect(() => {
      const span = this.span();
      this.available();
      untracked(() => this.playback.load(span));
    });
  }

  protected setQuantum(event: Event): void {
    this.store.updateSettings({ quantum: (event.target as HTMLInputElement).valueAsNumber });
  }
}
