import { SAMPLES } from './samples';

describe('recorded sample runs', () => {
  for (const sample of SAMPLES) {
    for (const { algorithm, result } of sample.runs) {
      it(`${sample.name} / ${algorithm} is consistent`, () => {
        const of = (id: number) => result.segments.filter((s) => s.jobId === id);
        const finish = (id: number) => Math.max(...of(id).map((s) => s.end));
        const start = (id: number) => Math.min(...of(id).map((s) => s.start));
        const average = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;

        for (const job of sample.jobs) {
          expect(of(job.id).reduce((total, s) => total + s.end - s.start, 0)).toBe(job.duration);
        }
        result.segments.slice(1).forEach((s, i) => expect(s.start).toBe(result.segments[i].end));

        const turnarounds = sample.jobs.map((j) => finish(j.id) - j.arrival);
        const waits = sample.jobs.map((j, i) => turnarounds[i] - j.duration);
        const responses = sample.jobs.map((j) => start(j.id) - j.arrival);
        expect(result.metrics.averageTurnaround).toBeCloseTo(average(turnarounds));
        expect(result.metrics.averageQueueWait).toBeCloseTo(average(waits));
        expect(result.metrics.maxQueueWait).toBe(Math.max(...waits));
        expect(result.metrics.averageResponse).toBeCloseTo(average(responses));
        expect(result.metrics.makespan).toBe(Math.max(...sample.jobs.map((j) => finish(j.id))));
      });
    }
  }
});
