export type Algorithm = 'fcfs' | 'sjf' | 'round-robin' | 'weighted-round-robin';

export const ALGORITHMS: { id: Algorithm; name: string; usesQuantum: boolean }[] = [
  { id: 'fcfs', name: 'First come, first served', usesQuantum: false },
  { id: 'sjf', name: 'Shortest job first', usesQuantum: false },
  { id: 'round-robin', name: 'Round robin', usesQuantum: true },
  { id: 'weighted-round-robin', name: 'Weighted round robin', usesQuantum: true },
];

export interface Job {
  id: number;
  name: string;
  arrival: number;
  duration: number;
  weight: number;
}

export type JobDraft = Omit<Job, 'id'>;

export interface RunSettings {
  algorithm: Algorithm;
  quantum: number;
}

export interface RunRequest extends RunSettings {
  jobs: Job[];
}

/** A job running on one worker over the half-open range [start, end). */
export interface Segment {
  jobId: number;
  worker: number;
  start: number;
  end: number;
}

export interface RunMetrics {
  averageQueueWait: number;
  maxQueueWait: number;
  averageTurnaround: number;
  averageResponse: number;
  makespan: number;
}

export interface RunResult {
  segments: Segment[];
  metrics: RunMetrics;
}
