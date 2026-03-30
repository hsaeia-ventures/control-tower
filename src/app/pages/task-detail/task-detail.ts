import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

@Component({
  selector: 'app-task-detail',
  template: `
    <div class="space-y-6">
      <div class="space-y-1">
        <p class="text-primary font-bold tracking-widest text-[10px] uppercase">Task Detail</p>
        <h2 class="text-4xl font-extrabold font-headline tracking-tight">Task #{{ taskId() }}</h2>
      </div>
      <div class="flex items-center justify-center h-64 rounded-xl bg-surface-container/50 border border-outline-variant/10">
        <div class="text-center space-y-3">
          <span class="material-symbols-outlined text-5xl text-on-surface-variant/30">description</span>
          <p class="text-on-surface-variant/50 text-sm">Task detail view coming soon</p>
        </div>
      </div>
    </div>
  `,
})
export class TaskDetailPage {
  private readonly route = inject(ActivatedRoute);
  readonly taskId = toSignal(this.route.paramMap.pipe(map((p) => p.get('id') ?? '')), { initialValue: '' });
}
