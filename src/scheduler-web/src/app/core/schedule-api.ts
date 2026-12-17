import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { Job, RunRequest, RunResult } from './models';
import { SAMPLES } from './samples';

/** The only place the UI gets results from. Swap the provider in app.config.ts for an HTTP version. */
export abstract class ScheduleApi {
  abstract run(request: RunRequest): Observable<RunResult>;
}

const sameJobs = (a: Job[], b: Job[]) =>
  a.length === b.length &&
  a.every((job, i) => {
    const other = b[i];
    return (
      job.id === other.id &&
      job.arrival === other.arrival &&
      job.duration === other.duration &&
      job.weight === other.weight
    );
  });

@Injectable()
export class SampleScheduleApi extends ScheduleApi {
  override run(request: RunRequest): Observable<RunResult> {
    const recorded = SAMPLES.filter((sample) => sameJobs(sample.jobs, request.jobs))
      .flatMap((sample) => sample.runs)
      .find(
        (run) =>
          run.algorithm === request.algorithm &&
          (run.quantum === null || run.quantum === request.quantum),
      );

    return recorded
      ? of(structuredClone(recorded.result))
      : throwError(
          () =>
            new Error(
              'There is no sample result for these jobs and settings. Custom runs will work once the C# engine is connected.',
            ),
        );
  }
}
