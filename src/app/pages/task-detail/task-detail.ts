import { Component, computed, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { TaskService } from '../../services/task.service';
import { TopicService } from '../../services/topic.service';
import { ToastService } from '../../services/toast.service';
import { TEAM_MEMBERS_MAP } from '../../data/team.data';
import { STATUS_CONFIG } from '../../data/status.data';
import { TaskStatus, TASK_STATUSES, TeamMember, Topic } from '../../models';
import {
  AvatarComponent,
  RoleBadgeComponent,
  StatusChipComponent,
  PriorityBadgeComponent,
  TopicTagComponent,
  NoteEntryComponent,
  UrlListComponent,
  EmptyStateComponent,
} from '../../components';
import type { NotePayload, UrlPayload } from '../../components';

@Component({
  selector: 'app-task-detail',
  standalone: true,
  imports: [
    AvatarComponent,
    RoleBadgeComponent,
    StatusChipComponent,
    PriorityBadgeComponent,
    TopicTagComponent,
    NoteEntryComponent,
    UrlListComponent,
    EmptyStateComponent,
  ],
  template: `
    @if (task(); as t) {
      <div class="space-y-6 max-w-6xl">
        <!-- Header -->
        <div class="space-y-2">
          <div class="flex items-center gap-3 flex-wrap">
            <span class="text-xs font-mono text-on-surface/30">#{{ taskId() }}</span>
            <app-status-chip
              [status]="t.status"
              (statusChange)="onStatusChange($event)"
            />
            <app-priority-badge [priority]="t.priority" />
            @if (t.dueDate) {
              <span class="flex items-center gap-1 text-xs text-on-surface/40">
                <span class="material-symbols-outlined text-[14px]">calendar_today</span>
                {{ formatDate(t.dueDate) }}
              </span>
            }
          </div>
          <h2 class="text-3xl font-extrabold font-headline tracking-tight text-on-surface">
            {{ t.title }}
          </h2>
          <div class="flex flex-wrap gap-1">
            @for (topic of getTopics(); track topic.id) {
              <app-topic-tag [topic]="topic" />
            }
          </div>
        </div>

        <!-- Two column layout -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Left column (2/3) -->
          <div class="lg:col-span-2 space-y-6">
            <!-- Assigned team -->
            <section class="space-y-3">
              <h3 class="text-xs font-bold text-on-surface/50 uppercase tracking-wider">Equipo asignado</h3>
              @if (getOwners().length === 0) {
                <p class="text-sm text-on-surface/30">Sin miembros asignados</p>
              } @else {
                <div class="flex flex-wrap gap-3">
                  @for (member of getOwners(); track member.id) {
                    <div class="flex items-center gap-2 bg-surface-container rounded-xl px-3 py-2">
                      <app-avatar [shortName]="member.shortName" [role]="member.role" [size]="28" [label]="member.name" />
                      <div class="flex flex-col">
                        <span class="text-sm font-medium text-on-surface">{{ member.name }}</span>
                        <app-role-badge [role]="member.role" />
                      </div>
                    </div>
                  }
                </div>
              }
            </section>

            <!-- Notes timeline -->
            <section class="space-y-3">
              <h3 class="text-xs font-bold text-on-surface/50 uppercase tracking-wider">
                Notas y actividad
                <span class="text-on-surface/30 font-normal">({{ t.notes.length }})</span>
              </h3>

              @if (t.notes.length > 0) {
                <div class="space-y-3">
                  @for (note of t.notes; track note.id) {
                    @let author = getMember(note.authorId);
                    <div class="flex gap-3 bg-surface-container/50 rounded-xl p-3">
                      @if (author) {
                        <app-avatar [shortName]="author.shortName" [role]="author.role" [size]="24" [label]="author.name" />
                      } @else {
                        <div class="w-6 h-6 rounded-full bg-surface-container-highest flex items-center justify-center">
                          <span class="material-symbols-outlined text-[14px] text-on-surface/40">smart_toy</span>
                        </div>
                      }
                      <div class="flex-1 space-y-1">
                        <div class="flex items-center gap-2">
                          <span class="text-xs font-semibold text-on-surface/70">
                            {{ author?.name ?? 'Sistema' }}
                          </span>
                          @if (author) {
                            <app-role-badge [role]="author.role" />
                          }
                          <span class="text-[10px] text-on-surface/30 ml-auto">
                            {{ formatDateTime(note.createdAt) }}
                          </span>
                        </div>
                        <p class="text-sm text-on-surface/80 whitespace-pre-wrap">{{ note.content }}</p>
                      </div>
                    </div>
                  }
                </div>
              } @else {
                <p class="text-sm text-on-surface/30">Sin notas aún</p>
              }

              <!-- Add note -->
              <app-note-entry
                authorId="jesus-c"
                placeholder="Agrega una nota o actualización…"
                (noteSubmit)="onAddNote($event)"
              />
            </section>
          </div>

          <!-- Right column (1/3) -->
          <div class="space-y-6">
            <!-- Quick status buttons -->
            <section class="space-y-3">
              <h3 class="text-xs font-bold text-on-surface/50 uppercase tracking-wider">Cambiar estado</h3>
              <div class="flex flex-col gap-1.5">
                @for (status of allStatuses; track status) {
                  <button
                    type="button"
                    class="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all w-full text-left"
                    [class]="t.status === status
                      ? 'bg-primary/15 text-primary ring-1 ring-primary/30'
                      : 'bg-surface-container text-on-surface/50 hover:bg-surface-container-highest hover:text-on-surface/80'"
                    (click)="onStatusChange(status)"
                  >
                    <span
                      class="w-2 h-2 rounded-full shrink-0"
                      [style.background]="statusCfg(status).dotColor"
                    ></span>
                    {{ statusCfg(status).label }}
                    @if (t.status === status) {
                      <span class="material-symbols-outlined text-[14px] ml-auto">check</span>
                    }
                  </button>
                }
              </div>
            </section>

            <!-- Reference URLs -->
            <section class="space-y-3">
              <h3 class="text-xs font-bold text-on-surface/50 uppercase tracking-wider">Reference URLs</h3>
              <app-url-list
                [urls]="t.referenceUrls"
                (urlAdd)="onAddUrl($event)"
                (urlRemove)="onRemoveUrl($event)"
              />
            </section>

            <!-- Mini metrics -->
            <section class="space-y-3">
              <h3 class="text-xs font-bold text-on-surface/50 uppercase tracking-wider">Métricas</h3>
              <div class="space-y-2">
                <div class="flex items-center justify-between bg-surface-container rounded-xl px-3 py-2">
                  <span class="text-xs text-on-surface/50">Días desde creación</span>
                  <span class="text-sm font-bold text-on-surface">{{ daysSinceCreation() }}</span>
                </div>
                <div class="flex items-center justify-between bg-surface-container rounded-xl px-3 py-2">
                  <span class="text-xs text-on-surface/50">Total notas</span>
                  <span class="text-sm font-bold text-on-surface">{{ t.notes.length }}</span>
                </div>
                <div class="flex items-center justify-between bg-surface-container rounded-xl px-3 py-2">
                  <span class="text-xs text-on-surface/50">URLs de referencia</span>
                  <span class="text-sm font-bold text-on-surface">{{ t.referenceUrls.length }}</span>
                </div>
              </div>
            </section>

            <!-- Complete task CTA -->
            @if (t.status !== 'done') {
              <button
                type="button"
                class="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl
                       font-semibold text-sm text-surface-container-lowest
                       transition-transform hover:scale-105 active:scale-95"
                style="background: linear-gradient(135deg, #86efac 0%, #004d25 100%);"
                (click)="onStatusChange('done')"
              >
                <span class="material-symbols-outlined text-[18px]">check_circle</span>
                Complete Task
              </button>
            }
          </div>
        </div>
      </div>
    } @else {
      <app-empty-state
        icon="search_off"
        message="No se encontró la tarea solicitada."
        ctaLabel="Volver al Dashboard"
        ctaLink="/dashboard"
      />
    }
  `,
})
export class TaskDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly taskService = inject(TaskService);
  private readonly topicService = inject(TopicService);
  private readonly toastService = inject(ToastService);

  readonly taskId = toSignal(this.route.paramMap.pipe(map((p) => p.get('id') ?? '')), { initialValue: '' });

  protected readonly allStatuses = TASK_STATUSES;

  protected readonly task = computed(() => {
    const id = this.taskId();
    if (!id) return undefined;
    return this.taskService.getTaskById(id);
  });

  protected readonly daysSinceCreation = computed(() => {
    const t = this.task();
    if (!t) return 0;
    const diff = Date.now() - new Date(t.createdAt).getTime();
    return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
  });

  ngOnInit(): void {
    if (!this.taskService.loaded()) {
      this.taskService.loadFromStorage();
    }
    if (!this.topicService.loaded()) {
      this.topicService.loadFromStorage();
    }
  }

  protected statusCfg(status: TaskStatus) {
    return STATUS_CONFIG[status];
  }

  protected getTopics(): Topic[] {
    const t = this.task();
    if (!t) return [];
    return t.topicIds
      .map((id) => this.topicService.getTopicById(id))
      .filter((tp): tp is Topic => !!tp);
  }

  protected getOwners(): TeamMember[] {
    const t = this.task();
    if (!t) return [];
    return t.ownerIds
      .map((id) => TEAM_MEMBERS_MAP.get(id))
      .filter((m): m is TeamMember => !!m);
  }

  protected getMember(id: string): TeamMember | undefined {
    return TEAM_MEMBERS_MAP.get(id);
  }

  protected formatDate(iso: string): string {
    try {
      return new Date(iso).toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
      return iso;
    }
  }

  protected formatDateTime(iso: string): string {
    try {
      return new Date(iso).toLocaleString('es-CL', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  }

  protected async onStatusChange(newStatus: TaskStatus): Promise<void> {
    const t = this.task();
    if (!t || t.status === newStatus) return;
    await this.taskService.updateStatus(t.id, newStatus);
    this.toastService.success(`Estado actualizado a ${STATUS_CONFIG[newStatus].label}`);
  }

  protected async onAddNote(payload: NotePayload): Promise<void> {
    const t = this.task();
    if (!t) return;
    await this.taskService.addNote(t.id, payload.content, payload.authorId);
  }

  protected async onAddUrl(payload: UrlPayload): Promise<void> {
    const t = this.task();
    if (!t) return;
    await this.taskService.addReferenceUrl(t.id, payload.title, payload.url);
  }

  protected async onRemoveUrl(urlId: string): Promise<void> {
    const t = this.task();
    if (!t) return;
    await this.taskService.removeReferenceUrl(t.id, urlId);
  }
}
