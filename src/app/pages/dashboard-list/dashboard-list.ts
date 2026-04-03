import { Component, computed, effect, HostListener, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TaskService } from '../../services/task.service';
import { TopicService } from '../../services/topic.service';
import { ToastService } from '../../services/toast.service';
import { SearchService } from '../../services/search.service';
import { TEAM_MEMBERS, TEAM_MEMBERS_MAP } from '../../data/team.data';
import { STATUS_CONFIG } from '../../data/status.data';
import { Task, TaskStatus, TASK_STATUSES, Priority, TeamMember, Topic } from '../../models';
import {
  StatusChipComponent,
  AvatarStackComponent,
  PriorityBadgeComponent,
  TopicTagComponent,
  KpiCardComponent,
  EmptyStateComponent,
  WorkloadBarsComponent,
} from '../../components';

/** Returns days since a task was last updated. */
function daysSinceUpdate(task: Task): number {
  const updated = new Date(task.updatedAt).getTime();
  const now = Date.now();
  return Math.floor((now - updated) / (1000 * 60 * 60 * 24));
}

/** Returns staleness CSS class based on days since last update. */
export function stalenessClass(task: Task): string {
  if (task.status === 'done') return '';
  const days = daysSinceUpdate(task);
  if (days >= 7) return 'staleness-alert';
  if (days >= 3) return 'staleness-warning';
  return '';
}

@Component({
  selector: 'app-dashboard-list',
  standalone: true,
  imports: [
    RouterLink,
    StatusChipComponent,
    AvatarStackComponent,
    PriorityBadgeComponent,
    TopicTagComponent,
    KpiCardComponent,
    EmptyStateComponent,
    WorkloadBarsComponent,
  ],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div class="space-y-1">
          <p class="text-primary font-bold tracking-widest text-[10px] uppercase">Project Overview</p>
          <h2 class="text-4xl font-extrabold font-headline tracking-tight">Dashboard</h2>
        </div>
        <div class="flex items-center gap-3">
          <!-- View toggle -->
          <div class="flex items-center bg-surface-container rounded-xl p-0.5">
            <button
              class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors bg-primary/15 text-primary"
            >
              <span class="material-symbols-outlined text-[16px]">view_list</span>
              List
            </button>
            <a
              routerLink="/board"
              class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors text-on-surface/50 hover:text-on-surface/80"
            >
              <span class="material-symbols-outlined text-[16px]">view_kanban</span>
              Board
            </a>
          </div>
        </div>
      </div>

      <!-- Filters -->
      <div class="flex flex-wrap items-center gap-2">
        <!-- Topic filter -->
        <div class="flex flex-wrap items-center gap-1.5">
          <button
            class="px-2.5 py-1 rounded-full text-xs font-medium transition-colors"
            [class]="!filterTopic() ? 'bg-primary/15 text-primary' : 'bg-surface-container text-on-surface/50 hover:text-on-surface/80'"
            (click)="setTopicFilter(null)"
          >Todos</button>
          @for (topic of topicService.topics(); track topic.id) {
            <button
              class="px-2.5 py-1 rounded-full text-xs font-medium transition-colors"
              [class]="filterTopic() === topic.id ? 'bg-primary/15 text-primary' : 'bg-surface-container text-on-surface/50 hover:text-on-surface/80'"
              (click)="setTopicFilter(topic.id)"
            >{{ topic.name }}</button>
          }
        </div>
        <!-- Priority filter -->
        <select
          class="bg-surface-container text-on-surface/80 text-xs rounded-lg px-2.5 py-1.5 border border-white/8 focus:border-primary/40 outline-none"
          [value]="filterPriority() ?? ''"
          (change)="onPriorityFilter($event)"
        >
          <option value="">Todas las prioridades</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <!-- Owner filter -->
        <select
          class="bg-surface-container text-on-surface/80 text-xs rounded-lg px-2.5 py-1.5 border border-white/8 focus:border-primary/40 outline-none"
          [value]="filterOwner() ?? ''"
          (change)="onOwnerFilter($event)"
        >
          <option value="">Todos los miembros</option>
          @for (m of teamMembers; track m.id) {
            <option [value]="m.id">{{ m.name }}</option>
          }
        </select>
      </div>

      <!-- Task table grouped by status -->
      @if (filteredTasks().length === 0) {
        <app-empty-state
          icon="task_alt"
          message="No hay tareas que coincidan con los filtros aplicados."
          ctaLabel="Crear tarea"
          ctaLink="/tasks/new"
        />
      } @else {
        @for (status of displayStatuses(); track status) {
          @let tasks = tasksByStatusFiltered()[status];
          @if (tasks.length > 0) {
            <section class="space-y-2">
              <!-- Section header -->
              <button
                class="flex items-center gap-2 w-full text-left group"
                (click)="toggleSection(status)"
              >
                <span
                  class="w-2 h-2 rounded-full shrink-0"
                  [style.background]="statusCfg(status).dotColor"
                ></span>
                <h3 class="text-sm font-bold text-on-surface/80">{{ statusCfg(status).label }}</h3>
                <span class="text-xs text-on-surface/40 font-medium">({{ tasks.length }})</span>
                <span
                  class="material-symbols-outlined text-[16px] text-on-surface/30 transition-transform ml-auto"
                  [class.rotate-180]="!collapsedSections()[status]"
                >expand_more</span>
              </button>

              <!-- Tasks table -->
              @if (!collapsedSections()[status]) {
                <div class="rounded-xl border border-white/5 overflow-visible">
                  <table class="w-full text-sm border-collapse">
                    <thead>
                      <tr class="bg-surface-container-highest/30 text-[11px] uppercase tracking-wider text-on-surface/40 font-semibold">
                        <th class="text-left px-4 py-2.5 rounded-tl-xl">Nombre</th>
                        <th class="text-left px-4 py-2.5 hidden sm:table-cell">Status</th>
                        <th class="text-left px-4 py-2.5 hidden md:table-cell">Tópicos</th>
                        <th class="text-left px-4 py-2.5 hidden lg:table-cell">Equipo</th>
                        <th class="text-left px-4 py-2.5 hidden lg:table-cell">Fecha</th>
                        <th class="text-left px-4 py-2.5 rounded-tr-xl">Prioridad</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (task of tasks; track task.id; let idx = $index; let isLast = $last) {
                        <tr
                          class="border-t border-white/5 hover:bg-surface-container-highest/20 transition-colors cursor-pointer"
                          [class.opacity-50]="task.status === 'done'"
                          [class]="getStalenessClass(task)"
                          [attr.data-task-id]="task.id"
                        >
                          <td [class]="'px-4 py-3' + (isLast ? ' rounded-bl-xl' : '')">
                            <a
                              [routerLink]="['/tasks', task.id]"
                              class="font-medium text-on-surface hover:text-primary transition-colors"
                              [class.line-through]="task.status === 'done'"
                            >{{ task.title }}</a>
                          </td>
                          <td class="px-4 py-3 hidden sm:table-cell">
                            <app-status-chip
                              [status]="task.status"
                              (statusChange)="onStatusChange(task.id, $event)"
                            />
                          </td>
                          <td class="px-4 py-3 hidden md:table-cell">
                            <div class="flex flex-wrap gap-1">
                              @for (topic of getTopics(task); track topic.id) {
                                <app-topic-tag [topic]="topic" />
                              }
                            </div>
                          </td>
                          <td class="px-4 py-3 hidden lg:table-cell">
                            <app-avatar-stack [members]="getOwners(task)" [max]="3" [size]="24" />
                          </td>
                          <td class="px-4 py-3 hidden lg:table-cell text-on-surface/50 text-xs">
                            @if (task.dueDate) {
                              {{ formatDate(task.dueDate) }}
                            } @else {
                              <span class="text-on-surface/20">—</span>
                            }
                          </td>
                          <td [class]="'px-4 py-3' + (isLast ? ' rounded-br-xl' : '')">
                            <app-priority-badge [priority]="task.priority" />
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              }
            </section>
          }
        }
      }

      <!-- Workload Bars -->
      @if (taskService.totalCount() > 0) {
        <app-workload-bars />
      }

      <!-- KPIs Footer -->
      @if (taskService.totalCount() > 0) {
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4">
          <app-kpi-card
            [value]="taskService.totalCount()"
            label="Total Tasks"
          />
          <app-kpi-card
            [value]="activeTasks()"
            label="Tareas activas"
          />
          <app-kpi-card
            [value]="taskService.completionPercentage() + '%'"
            label="Completadas"
          />
          <app-kpi-card
            [value]="avgTasksPerPerson()"
            label="Tareas/persona"
          />
        </div>
      }
    </div>
  `,
})
export class DashboardListPage implements OnInit {
  protected readonly taskService = inject(TaskService);
  protected readonly topicService = inject(TopicService);
  private readonly toastService = inject(ToastService);
  private readonly searchService = inject(SearchService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly teamMembers = TEAM_MEMBERS;

  /** Tracks whether URL query params have been applied on init. */
  private urlParamsApplied = false;

  // Filters
  protected readonly filterTopic = signal<string | null>(null);
  protected readonly filterPriority = signal<Priority | null>(null);
  protected readonly filterOwner = signal<string | null>(null);

  // Keyboard navigation — index of currently selected task row
  protected readonly selectedTaskIndex = signal(-1);

  // Collapsed sections
  protected readonly collapsedSections = signal<Record<TaskStatus, boolean>>({
    todo: false,
    'in-progress': false,
    'in-review': false,
    blocked: false,
    done: false,
  });

  // Computed
  protected readonly displayStatuses = computed(() => TASK_STATUSES);

  protected readonly filteredTasks = computed(() => {
    let tasks = this.taskService.tasks();
    const query = this.searchService.query().toLowerCase().trim();
    const topic = this.filterTopic();
    const priority = this.filterPriority();
    const owner = this.filterOwner();

    if (query) {
      tasks = tasks.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.ownerIds.some((oid) => {
            const member = TEAM_MEMBERS_MAP.get(oid);
            return member?.name.toLowerCase().includes(query);
          }) ||
          t.topicIds.some((tid) => {
            const tp = this.topicService.getTopicById(tid);
            return tp?.name.toLowerCase().includes(query);
          }),
      );
    }
    if (topic) {
      tasks = tasks.filter((t) => t.topicIds.includes(topic));
    }
    if (priority) {
      tasks = tasks.filter((t) => t.priority === priority);
    }
    if (owner) {
      tasks = tasks.filter((t) => t.ownerIds.includes(owner));
    }
    return tasks;
  });

  protected readonly tasksByStatusFiltered = computed(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      todo: [],
      'in-progress': [],
      'in-review': [],
      blocked: [],
      done: [],
    };
    for (const task of this.filteredTasks()) {
      grouped[task.status].push(task);
    }
    return grouped;
  });

  protected readonly activeTasks = computed(() => {
    const counts = this.taskService.statusCounts();
    return counts['in-progress'] + counts['in-review'] + counts['todo'];
  });

  protected readonly avgTasksPerPerson = computed(() => {
    const total = this.taskService.totalCount();
    const ownersSet = new Set<string>();
    for (const t of this.taskService.tasks()) {
      for (const o of t.ownerIds) ownersSet.add(o);
    }
    const owners = ownersSet.size;
    if (owners === 0) return '0';
    return (total / owners).toFixed(1);
  });

  constructor() {
    // Sync filter signals → URL query params (skip initial read phase)
    effect(() => {
      const topic = this.filterTopic();
      const priority = this.filterPriority();
      const owner = this.filterOwner();

      if (!this.urlParamsApplied) return; // Don't write until we've read

      const queryParams: Record<string, string | null> = {
        topic: topic ?? null,
        priority: priority ?? null,
        owner: owner ?? null,
      };
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams,
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    });
  }

  ngOnInit(): void {
    if (!this.taskService.loaded()) {
      this.taskService.loadFromStorage();
    }
    if (!this.topicService.loaded()) {
      this.topicService.loadFromStorage();
    }

    // Read URL query params and apply as initial filter values
    const params = this.route.snapshot.queryParamMap;
    const topic = params.get('topic');
    const priority = params.get('priority');
    const owner = params.get('owner');
    if (topic) this.filterTopic.set(topic);
    if (priority) this.filterPriority.set(priority as Priority);
    if (owner) this.filterOwner.set(owner);
    this.urlParamsApplied = true;
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      this.handleArrowNavigation(event);
    }
    if (event.key === 'Enter') {
      this.handleEnterNavigation(event);
    }
  }

  private handleArrowNavigation(event: KeyboardEvent): void {
    const allTasks = this.filteredTasks();
    if (allTasks.length === 0) return;

    event.preventDefault();
    const currentIndex = this.selectedTaskIndex();
    let newIndex: number;
    if (event.key === 'ArrowDown') {
      newIndex = currentIndex < allTasks.length - 1 ? currentIndex + 1 : 0;
    } else {
      newIndex = currentIndex > 0 ? currentIndex - 1 : allTasks.length - 1;
    }
    this.selectedTaskIndex.set(newIndex);

    const task = allTasks[newIndex];
    document.querySelector(`[data-task-id="${task.id}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  private handleEnterNavigation(event: KeyboardEvent): void {
    const idx = this.selectedTaskIndex();
    const allTasks = this.filteredTasks();
    if (idx >= 0 && idx < allTasks.length) {
      event.preventDefault();
      this.router.navigate(['/tasks', allTasks[idx].id]);
    }
  }

  protected statusCfg(status: TaskStatus) {
    return STATUS_CONFIG[status];
  }

  protected toggleSection(status: TaskStatus): void {
    this.collapsedSections.update((s) => ({ ...s, [status]: !s[status] }));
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

  /** Set topic filter via method (to support URL persistence). */
  protected setTopicFilter(topicId: string | null): void {
    this.filterTopic.set(topicId);
  }

  protected onPriorityFilter(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.filterPriority.set(val ? (val as Priority) : null);
  }

  protected onOwnerFilter(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.filterOwner.set(val || null);
  }

  protected getStalenessClass(task: Task): string {
    return stalenessClass(task);
  }

  protected async onStatusChange(taskId: string, newStatus: TaskStatus): Promise<void> {
    await this.taskService.updateStatus(taskId, newStatus);
    this.toastService.success(`Estado actualizado a ${STATUS_CONFIG[newStatus].label}`);
  }
}
