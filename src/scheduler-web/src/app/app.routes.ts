import { Routes } from '@angular/router';
import { CompareView } from './compare-view/compare-view';
import { ScheduleView } from './schedule-view/schedule-view';

export const routes: Routes = [
  { path: '', component: ScheduleView, title: 'Schedule | Smart Task Scheduler' },
  { path: 'compare', component: CompareView, title: 'Compare | Smart Task Scheduler' },
  { path: '**', redirectTo: '' },
];
