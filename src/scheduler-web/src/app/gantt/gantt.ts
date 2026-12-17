import { Component, computed, input } from '@angular/core';
import { jobColor } from '../core/job-progress';
import { Job, Segment } from '../core/models';

const ROW_HEIGHT = 40;
const AXIS_HEIGHT = 28;

/** A round step (1, 2 or 5 times a power of ten) giving at most about eight gaps. */
export function tickStep(span: number): number {
  const rough = Math.max(1, span / 8);
  const power = 10 ** Math.floor(Math.log10(rough));
  return ([1, 2, 5, 10].find((n) => n * power >= rough) ?? 10) * power;
}

@Component({
  selector: 'app-gantt',
  templateUrl: './gantt.html',
  styleUrl: './gantt.css',
})
export class Gantt {
  readonly jobs = input.required<Job[]>();
  readonly segments = input.required<Segment[]>();
  /** The moment being shown. Work after it is drawn faded. */
  readonly tick = input.required<number>();
  /** Length of the time axis. Set it to give several charts the same scale. */
  readonly span = input<number>();

  protected readonly rowHeight = ROW_HEIGHT;
  protected readonly end = computed(
    () => this.span() ?? Math.max(1, ...this.segments().map((s) => s.end)),
  );
  protected readonly bodyHeight = computed(() => this.jobs().length * ROW_HEIGHT);
  protected readonly height = computed(() => this.bodyHeight() + AXIS_HEIGHT);

  protected readonly ticks = computed(() => {
    const step = tickStep(this.end());
    const ticks: number[] = [];
    for (let t = 0; t < this.end() - step / 2; t += step) ticks.push(t);
    return [...ticks, this.end()];
  });

  protected readonly rows = computed(() =>
    this.jobs().map((job, index) => {
      const segments = this.segments().filter((s) => s.jobId === job.id);
      return {
        job,
        color: jobColor(index),
        y: index * ROW_HEIGHT,
        segments,
        finish: Math.max(job.arrival, ...segments.map((s) => s.end)),
      };
    }),
  );

  protected percent(tick: number): string {
    return `${(Math.max(0, tick) / this.end()) * 100}%`;
  }

  /** Width of the part of [start, end) that has already happened. */
  protected elapsed(start: number, end: number): string {
    return this.percent(Math.min(this.tick(), end) - start);
  }
}
