import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, forkJoin, map, of } from 'rxjs';
import { Algorithm, ALGORITHMS, Job, JobDraft, RunResult, RunSettings } from './models';
import { SAMPLES, SampleWorkload } from './samples';
import { ScheduleApi } from './schedule-api';

export const MAX_JOBS = 200;

interface Outcome {
  inputKey: string;
  result?: RunResult;
  error?: string;
}

export interface ComparedRun {
  algorithm: Algorithm;
  name: string;
  /** Null when no result is available for this algorithm. */
  result: RunResult | null;
}

@Injectable({ providedIn: 'root' })
export class WorkspaceStore {
  private readonly api = inject(ScheduleApi);

  private readonly jobList = signal<Job[]>(SAMPLES[0].jobs);
  private readonly runSettings = signal<RunSettings>(SAMPLES[0].settings);
  private readonly outcome = signal<Outcome | null>(null);
  private readonly comparisonOutcome = signal<{ inputKey: string; runs: ComparedRun[] } | null>(
    null,
  );

  readonly jobs = this.jobList.asReadonly();
  readonly settings = this.runSettings.asReadonly();
  /** The sample these jobs came from, or null once they have been edited. */
  readonly sample = computed(() => SAMPLES.find((s) => s.jobs === this.jobs()) ?? null);

  readonly usesQuantum = computed(
    () => ALGORITHMS.find((a) => a.id === this.settings().algorithm)!.usesQuantum,
  );
  readonly quantumValid = computed(() => {
    const quantum = this.settings().quantum;
    return Number.isInteger(quantum) && quantum >= 1 && quantum <= 10_000;
  });
  readonly canRun = computed(
    () => this.jobs().length > 0 && (!this.usesQuantum() || this.quantumValid()),
  );

  private readonly inputKey = computed(() => JSON.stringify([this.jobs(), this.settings()]));
  private readonly comparisonKey = computed(() =>
    JSON.stringify([this.jobs(), this.settings().quantum]),
  );

  /** Hidden as soon as the jobs or settings change, so a chart never shows outdated results. */
  private readonly currentOutcome = computed(() => {
    const outcome = this.outcome();
    return outcome?.inputKey === this.inputKey() ? outcome : null;
  });
  readonly result = computed(() => this.currentOutcome()?.result ?? null);
  readonly error = computed(() => this.currentOutcome()?.error ?? null);
  readonly comparison = computed(() => {
    const outcome = this.comparisonOutcome();
    return outcome?.inputKey === this.comparisonKey() ? outcome.runs : null;
  });

  loadSample(sample: SampleWorkload): void {
    this.jobList.set(sample.jobs);
    this.runSettings.set(sample.settings);
  }

  addJob(draft: JobDraft): void {
    if (this.jobs().length >= MAX_JOBS) return;
    const id = Math.max(0, ...this.jobs().map((job) => job.id)) + 1;
    this.jobList.update((jobs) => [...jobs, { id, ...draft }]);
  }

  updateJob(id: number, draft: JobDraft): void {
    this.jobList.update((jobs) => jobs.map((job) => (job.id === id ? { id, ...draft } : job)));
  }

  removeJob(id: number): void {
    this.jobList.update((jobs) => jobs.filter((job) => job.id !== id));
  }

  updateSettings(change: Partial<RunSettings>): void {
    this.runSettings.update((settings) => ({ ...settings, ...change }));
  }

  run(): void {
    if (!this.canRun()) return;
    const inputKey = this.inputKey();
    this.api.run({ jobs: this.jobs(), ...this.settings() }).subscribe({
      next: (result) => this.outcome.set({ inputKey, result }),
      error: (error: Error) => this.outcome.set({ inputKey, error: error.message }),
    });
  }

  compare(): void {
    if (this.jobs().length === 0 || !this.quantumValid()) return;
    const inputKey = this.comparisonKey();
    const { quantum } = this.settings();
    forkJoin(
      ALGORITHMS.map(({ id, name }) =>
        this.api.run({ jobs: this.jobs(), algorithm: id, quantum }).pipe(
          catchError(() => of(null)),
          map((result) => ({ algorithm: id, name, result })),
        ),
      ),
    ).subscribe((runs) => this.comparisonOutcome.set({ inputKey, runs }));
  }
}
