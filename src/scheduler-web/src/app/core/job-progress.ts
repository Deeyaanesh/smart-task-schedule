import { Job, Segment } from './models';

export type JobState = 'not-arrived' | 'waiting' | 'running' | 'done';

export const STATE_LABELS: Record<JobState, string> = {
  'not-arrived': 'Not arrived',
  waiting: 'Waiting',
  running: 'Running',
  done: 'Done',
};

export interface JobProgress {
  job: Job;
  color: string;
  state: JobState;
  /** Whole ticks of work finished so far. */
  completed: number;
}

/** Colour depends on position in the list, so a job keeps it in every chart. */
export const jobColor = (index: number) => `var(--job-${(index % 6) + 1})`;

/** Reads each job's state at a moment in a finished run. */
export function progressAt(jobs: Job[], segments: Segment[], tick: number): JobProgress[] {
  return jobs.map((job, index) => {
    const own = segments.filter((s) => s.jobId === job.id);
    const ran = own.reduce((sum, s) => sum + Math.max(0, Math.min(tick, s.end) - s.start), 0);
    const state: JobState =
      own.length > 0 && own.every((s) => tick >= s.end)
        ? 'done'
        : own.some((s) => s.start <= tick && tick < s.end)
          ? 'running'
          : tick < job.arrival
            ? 'not-arrived'
            : 'waiting';
    return { job, color: jobColor(index), state, completed: Math.floor(ran) };
  });
}
