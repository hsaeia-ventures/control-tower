import { Component } from '@angular/core';

@Component({
  selector: 'app-dashboard-list',
  template: `
    <div class="space-y-6">
      <div class="space-y-1">
        <p class="text-primary font-bold tracking-widest text-[10px] uppercase">Project Overview</p>
        <h2 class="text-4xl font-extrabold font-headline tracking-tight">Dashboard</h2>
      </div>
      <div class="flex items-center justify-center h-64 rounded-xl bg-surface-container/50 border border-outline-variant/10">
        <div class="text-center space-y-3">
          <span class="material-symbols-outlined text-5xl text-on-surface-variant/30">assignment</span>
          <p class="text-on-surface-variant/50 text-sm">Task list view coming soon</p>
        </div>
      </div>
    </div>
  `,
})
export class DashboardListPage {}
