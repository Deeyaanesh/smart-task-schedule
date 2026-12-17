import { Algorithm, Job, RunResult, RunSettings } from './models';

export interface RecordedRun {
  algorithm: Algorithm;
  /** Null when the algorithm does not use a quantum. */
  quantum: number | null;
  result: RunResult;
}

export interface SampleWorkload {
  name: string;
  jobs: Job[];
  settings: RunSettings;
  runs: RecordedRun[];
}

/**
 * Hand-worked results for the cases in section 12 of docs/PRD.md.
 * They stand in for the C# engine; nothing in the frontend schedules jobs.
 */
export const SAMPLES: SampleWorkload[] = [
  {
    name: 'Long job first',
    jobs: [
      { id: 1, name: 'A', arrival: 0, duration: 24, weight: 1 },
      { id: 2, name: 'B', arrival: 0, duration: 3, weight: 1 },
      { id: 3, name: 'C', arrival: 0, duration: 3, weight: 1 },
    ],
    settings: { algorithm: 'fcfs', quantum: 4 },
    runs: [
      {
        algorithm: 'fcfs',
        quantum: null,
        result: {
          segments: [
            { jobId: 1, worker: 0, start: 0, end: 24 },
            { jobId: 2, worker: 0, start: 24, end: 27 },
            { jobId: 3, worker: 0, start: 27, end: 30 },
          ],
          metrics: {
            averageQueueWait: 17,
            maxQueueWait: 27,
            averageTurnaround: 27,
            averageResponse: 17,
            makespan: 30,
          },
        },
      },
      {
        algorithm: 'sjf',
        quantum: null,
        result: {
          segments: [
            { jobId: 2, worker: 0, start: 0, end: 3 },
            { jobId: 3, worker: 0, start: 3, end: 6 },
            { jobId: 1, worker: 0, start: 6, end: 30 },
          ],
          metrics: {
            averageQueueWait: 3,
            maxQueueWait: 6,
            averageTurnaround: 13,
            averageResponse: 3,
            makespan: 30,
          },
        },
      },
      {
        algorithm: 'round-robin',
        quantum: 4,
        result: {
          segments: [
            { jobId: 1, worker: 0, start: 0, end: 4 },
            { jobId: 2, worker: 0, start: 4, end: 7 },
            { jobId: 3, worker: 0, start: 7, end: 10 },
            { jobId: 1, worker: 0, start: 10, end: 30 },
          ],
          metrics: {
            averageQueueWait: 17 / 3,
            maxQueueWait: 7,
            averageTurnaround: 47 / 3,
            averageResponse: 11 / 3,
            makespan: 30,
          },
        },
      },
      {
        algorithm: 'weighted-round-robin',
        quantum: 4,
        result: {
          segments: [
            { jobId: 1, worker: 0, start: 0, end: 4 },
            { jobId: 2, worker: 0, start: 4, end: 7 },
            { jobId: 3, worker: 0, start: 7, end: 10 },
            { jobId: 1, worker: 0, start: 10, end: 30 },
          ],
          metrics: {
            averageQueueWait: 17 / 3,
            maxQueueWait: 7,
            averageTurnaround: 47 / 3,
            averageResponse: 11 / 3,
            makespan: 30,
          },
        },
      },
    ],
  },
  {
    name: 'Weighted turns',
    jobs: [
      { id: 1, name: 'A', arrival: 0, duration: 6, weight: 2 },
      { id: 2, name: 'B', arrival: 0, duration: 4, weight: 1 },
      { id: 3, name: 'C', arrival: 0, duration: 2, weight: 1 },
    ],
    settings: { algorithm: 'weighted-round-robin', quantum: 2 },
    runs: [
      {
        algorithm: 'fcfs',
        quantum: null,
        result: {
          segments: [
            { jobId: 1, worker: 0, start: 0, end: 6 },
            { jobId: 2, worker: 0, start: 6, end: 10 },
            { jobId: 3, worker: 0, start: 10, end: 12 },
          ],
          metrics: {
            averageQueueWait: 16 / 3,
            maxQueueWait: 10,
            averageTurnaround: 28 / 3,
            averageResponse: 16 / 3,
            makespan: 12,
          },
        },
      },
      {
        algorithm: 'sjf',
        quantum: null,
        result: {
          segments: [
            { jobId: 3, worker: 0, start: 0, end: 2 },
            { jobId: 2, worker: 0, start: 2, end: 6 },
            { jobId: 1, worker: 0, start: 6, end: 12 },
          ],
          metrics: {
            averageQueueWait: 8 / 3,
            maxQueueWait: 6,
            averageTurnaround: 20 / 3,
            averageResponse: 8 / 3,
            makespan: 12,
          },
        },
      },
      {
        algorithm: 'round-robin',
        quantum: 2,
        result: {
          segments: [
            { jobId: 1, worker: 0, start: 0, end: 2 },
            { jobId: 2, worker: 0, start: 2, end: 4 },
            { jobId: 3, worker: 0, start: 4, end: 6 },
            { jobId: 1, worker: 0, start: 6, end: 8 },
            { jobId: 2, worker: 0, start: 8, end: 10 },
            { jobId: 1, worker: 0, start: 10, end: 12 },
          ],
          metrics: {
            averageQueueWait: 16 / 3,
            maxQueueWait: 6,
            averageTurnaround: 28 / 3,
            averageResponse: 2,
            makespan: 12,
          },
        },
      },
      {
        algorithm: 'weighted-round-robin',
        quantum: 2,
        result: {
          segments: [
            { jobId: 1, worker: 0, start: 0, end: 4 },
            { jobId: 2, worker: 0, start: 4, end: 6 },
            { jobId: 3, worker: 0, start: 6, end: 8 },
            { jobId: 1, worker: 0, start: 8, end: 10 },
            { jobId: 2, worker: 0, start: 10, end: 12 },
          ],
          metrics: {
            averageQueueWait: 6,
            maxQueueWait: 8,
            averageTurnaround: 10,
            averageResponse: 10 / 3,
            makespan: 12,
          },
        },
      },
    ],
  },
];
