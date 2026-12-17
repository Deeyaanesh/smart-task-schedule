import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Job } from '../core/models';
import { WorkspaceStore } from '../core/workspace-store';
import { Icon } from '../shared/icon';

const wholeNumber = (min: number) => [
  Validators.required,
  Validators.min(min),
  Validators.max(10_000),
  Validators.pattern(/^\d+$/),
];

@Component({
  selector: 'app-job-dialog',
  imports: [Icon, ReactiveFormsModule],
  templateUrl: './job-dialog.html',
  styleUrl: './job-dialog.css',
})
export class JobDialog {
  private readonly store = inject(WorkspaceStore);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly editing = signal<Job | null>(null);
  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(40)]],
    arrival: [0, wholeNumber(0)],
    duration: [1, wholeNumber(1)],
    weight: [1, wholeNumber(1)],
  });

  protected readonly numberFields = [
    { key: 'arrival', label: 'Arrival tick', min: 0 },
    { key: 'duration', label: 'Duration in ticks', min: 1 },
    { key: 'weight', label: 'Weight (for weighted round robin)', min: 1 },
  ] as const;

  open(job: Job | null = null): void {
    this.editing.set(job);
    if (job) {
      const { id: _, ...values } = job;
      this.form.reset(values);
    } else {
      this.form.reset();
    }
    this.dialog().nativeElement.showModal();
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  protected showError(key: 'name' | 'arrival' | 'duration' | 'weight'): boolean {
    const control = this.form.controls[key];
    return control.invalid && control.touched;
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const draft = { ...value, name: value.name.trim() };
    const job = this.editing();
    if (job) this.store.updateJob(job.id, draft);
    else this.store.addJob(draft);
    this.close();
  }
}
