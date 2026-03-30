import { Component, computed, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CdkDragDrop, CdkDropList, CdkDrag } from '@angular/cdk/drag-drop';
import { TaskService } from '../../services/task.service';
import { TopicService } from '../../services/topic.service';
import { ToastService } from '../../services/toast.service';
import { SearchService } from '../../services/search.service';
import { TEAM_MEMBERS_MAP } from '../../data/team.data';
import { STATUS_CONFIG } from '../../data/status.data';
import { Task, TaskStatus, TASK_STATUSES, TeamMember, Topic } from '../../models';
import { stalenessClass } from '../dashboard-list/dashboard-list';
import {
  AvatarStackComponent,
  PriorityBadgeComponent,
  TopicTagComponent,
  EmptyStateComponent,
} from '../../components';

@Component({
  selector: 'app-dashboard-board',
  standalone: true,
  imports: [
    RouterLink,
    CdkDropList,
    CdkDrag,
    AvatarStackComponent,
    PriorityBadgeComponent,
    TopicTagComponent,
    EmptyStateComponent,
  ],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div class="space-y-1">
          <p class="text-primary font-bold tracking-widest text-[10px] uppercase">Workspace</p>
          <h2 class="text-4xl font-extrabold font-headline tracking-tight">Board</h2>
        </div>
        <div class="flex items-center gap-3">
          <!-- View toggle -->
          <div class="flex items-center bg-surface-container rounded-xl p-0.5">
            <a
              routerLink="/dashboard"
              class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors text-on-surface/50 hover:text-on-surface/80"
            >
              <span class="material-symbols-outlined text-[16px]">view_list</span>
              List
            </a>
            <button
              class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors bg-primary/15 text-primary"
            >
              <span class="material-symbols-outlined text-[16px]">view_kanban</span>
              Board
            </button>
          </div>
        </div>
      </div>

      @if (taskService.totalCount() === 0) {
        <app-empty-state
          icon="view_kanban"
          message="No hay tareas todavía. Crea una para empezar."
          ctaLabel="Crear tarea"
          ctaLink="/tasks/new"
        />
      } @else {
        <!-- Kanban columns -->
        <div class="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 lg:-mx-10 lg:px-10 custom-scrollbar">
          @for (status of statuses; track status) {
            <div class="flex flex-col min-w-70 w-70 shrink-0">
              <!-- Column header -->
              <div class="flex items-center gap-2 px-3 py-2.5 mb-2">
                <span
                  class="w-2 h-2 rounded-full shrink-0"
                  [style.background]="statusCfg(status).dotColor"
                ></span>
                <h3 class="text-sm font-bold text-on-surface/80">{{ statusCfg(status).label }}</h3>
                <span class="text-xs text-on-surface/40 font-medium ml-1">{{ columnTasks(status).length }}</span>
              </div>

              <!-- Drop zone -->
              <div
                cdkDropList
                [cdkDropListData]="status"
                [cdkDropListConnectedTo]="dropListIds"
                [id]="'col-' + status"
                (cdkDropListDropped)="onDrop($event)"
                class="flex flex-col gap-2 min-h-30 p-2 rounded-xl bg-surface-container/30 border border-white/5 transition-colors"
                [class.bg-primary/5]="false"
              >
                @for (task of columnTasks(status); track task.id) {
                  <div
                    cdkDrag
                    [cdkDragData]="task"
                    class="rounded-xl bg-surface-container border border-white/8 p-3 space-y-2.5
                           hover:border-primary/20 transition-all cursor-grab active:cursor-grabbing
                           shadow-sm hover:shadow-md hover:shadow-primary/5"
                    [class.opacity-50]="task.status === 'done'"
                    [class]="getStalenessClass(task)"
                  >
                    <!-- Topic tags -->
                    @if (getTopics(task).length > 0) {
                      <div class="flex flex-wrap gap-1">
                        @for (topic of getTopics(task); track topic.id) {
                          <app-topic-tag [topic]="topic" />
                        }
                      </div>
                    }

                    <!-- Title -->
                    <a
                      [routerLink]="['/tasks', task.id]"
                      class="block text-sm font-medium text-on-surface hover:text-primary transition-colors"
                      [class.line-through]="task.status === 'done'"
                    >{{ task.title }}</a>

                    <!-- Footer: priority + avatars -->
                    <div class="flex items-center justify-between">
                      <app-priority-badge [priority]="task.priority" />
                      @if (getOwners(task).length > 0) {
                        <app-avatar-stack [members]="getOwners(task)" [max]="2" [size]="22" />
                      }
                    </div>

                    @if (task.dueDate) {
                      <div class="flex items-center gap-1 text-[11px] text-on-surface/40">
                        <span class="material-symbols-outlined text-[13px]">calendar_today</span>
                        {{ formatDate(task.dueDate) }}
                      </div>
                    }
                  </div>
                }

                @if (columnTasks(status).length === 0) {
                  <div class="flex items-center justify-center py-8 text-on-surface/20 text-xs">
                    <span class="material-symbols-outlined text-[20px] mr-1">drag_indicator</span>
                    Arrastra tareas aquí
                  </div>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class DashboardBoardPage implements OnInit {
  protected readonly taskService = inject(TaskService);
  protected readonly topicService = inject(TopicService);
  private readonly toastService = inject(ToastService);
  private readonly searchService = inject(SearchService);

  protected readonly statuses = TASK_STATUSES;

  protected readonly dropListIds = TASK_STATUSES.map((s) => 'col-' + s);

  protected readonly filteredTasks = computed(() => {
    const query = this.searchService.query().toLowerCase().trim();
    if (!query) return this.taskService.tasks();
    return this.taskService.tasks().filter(
      (t) =>
        t.title.toLowerCase().includes(query) ||
        t.ownerIds.some((oid) => {
          const m = TEAM_MEMBERS_MAP.get(oid);
          return m?.name.toLowerCase().includes(query);
        }) ||
        t.topicIds.some((tid) => {
          const topic = this.topicService.getTopicById(tid);
          return topic?.name.toLowerCase().includes(query);
        }),
    );
  });

  ngOnInit(): void {
    if (!this.taskService.loaded()) {
      this.taskService.loadFromStorage();
    }
    if (!this.topicService.loaded()) {
      this.topicService.loadFromStorage();
    }
  }

  protected columnTasks(status: TaskStatus): Task[] {
    return this.filteredTasks().filter((t) => t.status === status);
  }

  protected statusCfg(status: TaskStatus) {
    return STATUS_CONFIG[status];
  }

  protected getTopics(task: Task): Topic[] {
    return task.topicIds
      .map((id) => this.topicService.getTopicById(id))
      .filter((t): t is Topic => !!t);
  }

  protected getOwners(task: Task): TeamMember[] {
    return task.ownerIds
      .map((id) => TEAM_MEMBERS_MAP.get(id))
      .filter((m): m is TeamMember => !!m);
  }

  protected formatDate(iso: string): string {
    try {
      return new Date(iso).toLocaleDateString('es-CL', {
        day: '2-digit',
        month: 'short',
      });
    } catch {
      return iso;
    }
  }

  protected async onDrop(event: CdkDragDrop<TaskStatus>): Promise<void> {
    const task = event.item.data as Task;
    const newStatus = event.container.data;
    if (task.status === newStatus) return;

    await this.taskService.updateStatus(task.id, newStatus);
    this.toastService.success(`${task.title} → ${STATUS_CONFIG[newStatus].label}`);
  }

  protected getStalenessClass(task: Task): string {
    return stalenessClass(task);
  }
}
