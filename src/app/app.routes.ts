import { Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard-list/dashboard-list').then((m) => m.DashboardListPage),
      },
      {
        path: 'board',
        loadComponent: () => import('./pages/dashboard-board/dashboard-board').then((m) => m.DashboardBoardPage),
      },
      {
        path: 'tasks/new',
        loadComponent: () => import('./pages/task-create/task-create').then((m) => m.TaskCreatePage),
      },
      {
        path: 'tasks/:id',
        loadComponent: () => import('./pages/task-detail/task-detail').then((m) => m.TaskDetailPage),
      },
      {
        path: 'topics',
        loadComponent: () => import('./pages/topics-manager/topics-manager').then((m) => m.TopicsManagerPage),
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
