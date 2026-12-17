import { progressAt } from './job-progress';
import { Job, Segment } from './models';

describe('progressAt', () => {
  const jobs: Job[] = [
    { id: 1, name: 'A', arrival: 0, duration: 4, weight: 1 },
    { id: 2, name: 'B', arrival: 1, duration: 2, weight: 1 },
  ];
  const segments: Segment[] = [
    { jobId: 1, worker: 0, start: 0, end: 2 },
    { jobId: 2, worker: 0, start: 2, end: 4 },
    { jobId: 1, worker: 0, start: 4, end: 6 },
  ];
  const at = (tick: number) =>
    progressAt(jobs, segments, tick).map((p) => `${p.state} ${p.completed}`);

  it('follows each job through the run, with a segment ending before its end tick', () => {
    expect(at(0)).toEqual(['running 0', 'not-arrived 0']);
    expect(at(1.5)).toEqual(['running 1', 'waiting 0']);
    expect(at(2)).toEqual(['waiting 2', 'running 0']);
    expect(at(4)).toEqual(['running 2', 'done 2']);
    expect(at(6)).toEqual(['done 4', 'done 2']);
  });
});
