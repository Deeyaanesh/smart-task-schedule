import { DecimalPipe } from '@angular/common';
import { Component, computed, effect, inject, untracked } from '@angular/core';
import { JobState, progressAt, STATE_LABELS } from '../core/job-progress';
import { Algorithm, ALGORITHMS } from '../core/models';
import { Playback } from '../core/playback';
import { SAMPLES, SampleWorkload } from '../core/samples';
import { MAX_JOBS, WorkspaceStore } from '../core/workspace-store';
import { Gantt } from '../gantt/gantt';
import { JobDialog } from '../job-dialog/job-dialog';
import { Icon } from '../shared/icon';
import { Player } from '../shared/player';

@Component({
  selector: 'app-schedule-view',
  imports: [DecimalPipe, Gantt, Icon, JobDialog, Player],
  providers: [Playback],
  templateUrl: './schedule-view.html',
  styleUrl: './schedule-view.css',
})
export class ScheduleView {
  protected readonly store = inject(WorkspaceStore);
  protected readonly playback = inject(Playback);
  protected readonly algorithms = ALGORITHMS;
  protected readonly samples = SAMPLES;
  protected readonly stateLabels = STATE_LABELS;

  protected readonly isFull = computed(() => this.store.jobs().length >= MAX_JOBS);
  protected readonly progress = computed(() =>
    progressAt(this.store.jobs(), this.store.result()?.segments ?? [], this.playback.tick()),
  );
  protected readonly lanes = computed(() =>
    (['not-arrived', 'waiting', 'running', 'done'] as JobState[])
      .map((state) => ({ state, jobs: this.progress().filter((p) => p.state === state) }))
      .filter(
        ({ state }) => state !== 'not-arrived' || this.store.jobs().some((job) => job.arrival > 0),
      ),
  );

  constructor() {
    if (!this.store.result()) this.store.run();
    effect(() => {
      const result = this.store.result();
      untracked(() => {
        if (result) this.playback.load(result.metrics.makespan + this.firstArrival());
        else this.playback.pause();
      });
    });
  }

  private firstArrival(): number {
    return Math.min(...this.store.jobs().map((job) => job.arrival));
  }

  protected loadSample(sample: SampleWorkload): void {
    this.store.loadSample(sample);
    this.store.run();
  }

  protected setAlgorithm(event: Event): void {
    this.store.updateSettings({
      algorithm: (event.target as HTMLSelectElement).value as Algorithm,
    });
  }

  protected setQuantum(event: Event): void {
    this.store.updateSettings({ quantum: (event.target as HTMLInputElement).valueAsNumber });
  }
}
