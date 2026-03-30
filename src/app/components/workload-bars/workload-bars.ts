import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { TaskService } from '../../services/task.service';
import { TEAM_MEMBERS } from '../../data/team.data';
import { STATUS_CONFIG } from '../../data/status.data';
import { AvatarComponent } from '../avatar/avatar';
import { TaskStatus, TASK_STATUSES } from '../../models/task.model';

/** Workload breakdown for a single team member. */
interface MemberWorkload {
  id: string;
  name: string;
  shortName: string;
  role: 'TL' | 'Dev' | 'QA';
  total: number;
  byStatus: Record<TaskStatus, number>;
}

/**
 * Horizontal stacked bar chart showing workload per team member.
 * Each segment is colored according to status.
 *
 * @example
 * <app-workload-bars />
 */
@Component({
  selector: 'app-workload-bars',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AvatarComponent],
  template: `
    <section class="space-y-3">
      <div class="flex items-center justify-between">
        <h3 class="text-xs font-bold text-on-surface/50 uppercase tracking-wider">
          Carga por persona
        </h3>
        <!-- Legend -->
        <div class="flex items-center gap-3 flex-wrap">
          @for (status of statuses; track status) {
            <div class="flex items-center gap-1">
              <span
                class="w-2 h-2 rounded-full shrink-0"
                [style.background]="statusCfg(status).dotColor"
              ></span>
              <span class="text-[10px] text-on-surface/40">{{ statusCfg(status).label }}</span>
            </div>
          }
        </div>
      </div>

      @for (member of workload(); track member.id) {
        <div class="flex items-center gap-3">
          <!-- Avatar + name -->
          <div class="flex items-center gap-2 w-28 shrink-0">
            <app-avatar [shortName]="member.shortName" [role]="member.role" [size]="22" [label]="member.name" />
            <span class="text-xs text-on-surface/70 truncate">{{ member.name }}</span>
          </div>

          <!-- Stacked bar -->
          <div class="flex-1 flex items-center gap-0.5 h-5">
            @if (member.total === 0) {
              <div
                class="h-full w-full rounded bg-surface-container-highest/20"
                title="Sin tareas asignadas"
              ></div>
            } @else {
              @for (status of statuses; track status) {
                @if (member.byStatus[status] > 0) {
                  <div
                    class="h-full rounded transition-all"
                    [style.width.%]="(member.byStatus[status] / maxTasks()) * 100"
                    [style.background]="statusCfg(status).dotColor"
                    [title]="statusCfg(status).label + ': ' + member.byStatus[status]"
                  ></div>
                }
              }
            }
          </div>

          <!-- Count -->
          <span class="text-xs font-bold text-on-surface/60 w-6 text-right shrink-0">
            {{ member.total }}
          </span>
        </div>
      }
    </section>
  `,
})
export class WorkloadBarsComponent {
  private readonly taskService = inject(TaskService);

  protected readonly statuses = TASK_STATUSES;

  protected readonly workload = computed<MemberWorkload[]>(() => {
    const tasks = this.taskService.tasks();
    return TEAM_MEMBERS.map((m) => {
      const memberTasks = tasks.filter((t) => t.ownerIds.includes(m.id));
      const byStatus: Record<TaskStatus, number> = {
        todo: 0,
        'in-progress': 0,
        'in-review': 0,
        blocked: 0,
        done: 0,
      };
      for (const t of memberTasks) {
        byStatus[t.status]++;
      }
      return {
        id: m.id,
        name: m.name,
        shortName: m.shortName,
        role: m.role,
        total: memberTasks.length,
        byStatus,
      };
    }).sort((a, b) => b.total - a.total); // Sort by most loaded first
  });

  protected readonly maxTasks = computed(() => {
    const max = Math.max(...this.workload().map((m) => m.total), 1);
    return max;
  });

  protected statusCfg(status: TaskStatus) {
    return STATUS_CONFIG[status];
  }
}
