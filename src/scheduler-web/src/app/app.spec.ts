import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { SampleScheduleApi, ScheduleApi } from './core/schedule-api';
import { tickStep } from './gantt/gantt';

describe('screens', () => {
  let harness: RouterTestingHarness;
  let page: HTMLElement;

  const settle = () => harness.fixture.whenStable();
  const click = async (text: string) => {
    const button = [...page.querySelectorAll('button')].find(
      (b) => (b.getAttribute('aria-label') ?? b.textContent!.trim()) === text,
    );
    if (!button) throw new Error(`No button "${text}"`);
    button.click();
    await settle();
  };
  const type = async (id: string, value: string) => {
    const input = page.querySelector<HTMLInputElement>(`#${id}`)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await settle();
  };
  const choose = async (id: string, value: string) => {
    const select = page.querySelector<HTMLSelectElement>(`#${id}`)!;
    select.value = value;
    select.dispatchEvent(new Event('change'));
    await settle();
  };
  const save = async () => {
    page.querySelector<HTMLButtonElement>('dialog button[type=submit]')!.click();
    await settle();
  };
  const averageWait = () => page.querySelector('.lead dd')?.textContent?.trim();

  beforeEach(async () => {
    // jsdom may not implement modal dialogs.
    HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
      this.open = true;
    };
    HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
      this.open = false;
    };
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), { provide: ScheduleApi, useClass: SampleScheduleApi }],
    });
    harness = await RouterTestingHarness.create();
  });

  describe('schedule', () => {
    beforeEach(async () => {
      await harness.navigateByUrl('/');
      page = harness.routeNativeElement!;
    });

    it('opens with a run already showing', () => {
      expect(page.querySelectorAll('rect.planned').length).toBe(3);
      expect(averageWait()).toContain('17');
    });

    it('needs a new run after the algorithm changes', async () => {
      await choose('algorithm', 'sjf');
      expect(page.querySelector('app-gantt')).toBeNull();
      await click('Run');
      expect(averageWait()).toMatch(/^3\s/);
    });

    it('adds a job, then explains why it has no result', async () => {
      await click('Add job');
      await type('job-name', 'D');
      await save();
      expect(page.querySelectorAll('tbody tr').length).toBe(4);
      expect(page.querySelector('h1')!.textContent).toBe('Custom jobs');
      await click('Run');
      expect(page.querySelector('.message')!.textContent).toContain('no sample result');
    });

    it('keeps the dialog open for an invalid job', async () => {
      await click('Add job');
      await type('job-name', 'D');
      await type('job-duration', '1.5');
      await save();
      expect(page.querySelectorAll('tbody tr').length).toBe(3);
      expect(page.querySelector('#job-duration-error')).not.toBeNull();
      expect(page.querySelector('dialog')!.open).toBe(true);
    });

    it('edits and deletes a job', async () => {
      await click('Edit B');
      await type('job-name', 'Build');
      await save();
      await click('Delete Build');
      expect(page.querySelectorAll('tbody tr').length).toBe(2);
    });

    it('loads a sample with its settings and runs it', async () => {
      await click('Weighted turns');
      expect(page.querySelector<HTMLInputElement>('#quantum')!.value).toBe('2');
      expect(page.querySelectorAll('rect.planned').length).toBe(5);
    });
  });

  describe('compare', () => {
    beforeEach(async () => {
      await harness.navigateByUrl('/compare');
      page = harness.routeNativeElement!;
      await settle();
    });

    it('shows all four algorithms and marks the shortest wait', () => {
      expect(page.querySelectorAll('app-gantt').length).toBe(4);
      const best = [...page.querySelectorAll('tbody tr')].filter((r) => r.querySelector('.badge'));
      expect(best.map((r) => r.querySelector('th')!.textContent)).toEqual([
        expect.stringContaining('Shortest job first'),
      ]);
    });

    it('names the algorithms with no result at another quantum', async () => {
      await type('compare-quantum', '3');
      expect(page.querySelectorAll('app-gantt').length).toBe(2);
      expect(page.querySelector('.note')!.textContent).toContain(
        'Round robin, Weighted round robin',
      );
    });
  });
});

describe('tickStep', () => {
  it('picks round steps', () => {
    expect([1, 12, 30, 100, 10_000].map(tickStep)).toEqual([1, 2, 5, 20, 2000]);
  });
});
