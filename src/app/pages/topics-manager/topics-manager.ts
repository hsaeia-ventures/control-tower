import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../services/task.service';
import { TopicService } from '../../services/topic.service';
import { ToastService } from '../../services/toast.service';
import { TEAM_MEMBERS_MAP } from '../../data/team.data';
import { TeamMember } from '../../models';
import {
  AvatarStackComponent,
  SearchBarComponent,
} from '../../components';

@Component({
  selector: 'app-topics-manager',
  standalone: true,
  imports: [
    FormsModule,
    AvatarStackComponent,
    SearchBarComponent,
  ],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div class="space-y-1">
          <p class="text-primary font-bold tracking-widest text-[10px] uppercase">Organization</p>
          <h2 class="text-4xl font-extrabold font-headline tracking-tight">Topics Manager</h2>
          <p class="text-on-surface-variant/60 text-sm">Organize tasks into focused streams.</p>
        </div>
        <app-search-bar
          placeholder="Buscar tópicos..."
          (queryChange)="searchQuery.set($event)"
          class="w-full md:w-64"
        />
      </div>

      <!-- Topics grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <!-- New Topic card -->
        @if (creatingTopic()) {
          <div class="rounded-2xl border border-primary/30 bg-surface-container p-5 space-y-3">
            <input
              type="text"
              class="w-full bg-transparent text-lg font-bold font-headline text-on-surface
                     placeholder:text-on-surface/20 border-b border-white/10
                     focus:border-primary/40 outline-none pb-1 transition-colors"
              placeholder="Nombre del tópico"
              [(ngModel)]="newTopicName"
              (keydown.enter)="confirmCreate()"
              (keydown.escape)="cancelCreate()"
              #newTopicInput
              autofocus
            />
            <textarea
              class="w-full bg-surface-container-lowest rounded-lg px-3 py-2 text-sm
                     text-on-surface placeholder:text-on-surface/30 resize-none
                     border border-white/8 focus:border-primary/40 outline-none transition-colors"
              rows="2"
              placeholder="Descripción (opcional)"
              [(ngModel)]="newTopicDesc"
            ></textarea>
            <div class="flex gap-2 justify-end">
              <button
                type="button"
                class="text-xs text-on-surface/50 hover:text-on-surface/80 px-3 py-1.5"
                (click)="cancelCreate()"
              >Cancelar</button>
              <button
                type="button"
                class="inline-flex items-center gap-1 rounded-xl px-4 py-1.5 text-xs font-semibold
                       bg-primary/20 text-primary hover:bg-primary/30 transition-colors
                       disabled:opacity-40 disabled:cursor-not-allowed"
                [disabled]="!newTopicName.trim()"
                (click)="confirmCreate()"
              >
                <span class="material-symbols-outlined text-[14px]">add</span>
                Crear
              </button>
            </div>
          </div>
        } @else {
          <button
            type="button"
            class="rounded-2xl border-2 border-dashed border-white/10 p-5 flex flex-col items-center justify-center
                   gap-2 min-h-44 text-on-surface/30 hover:border-primary/30 hover:text-primary transition-all group"
            (click)="creatingTopic.set(true)"
          >
            <span class="material-symbols-outlined text-4xl group-hover:scale-110 transition-transform">add_circle_outline</span>
            <span class="text-sm font-semibold">Nuevo Tópico</span>
          </button>
        }

        <!-- Existing topic cards -->
        @for (topic of filteredTopics(); track topic.id) {
          <div class="rounded-2xl bg-surface-container border border-white/5 p-5 space-y-3
                      hover:border-primary/15 transition-colors group">
            <!-- Topic header -->
            <div class="flex items-start justify-between">
              <div class="flex items-center gap-2">
                @if (topic.icon) {
                  <span
                    class="material-symbols-outlined text-[22px]"
                    [style.color]="topic.color ?? 'var(--color-on-surface)'"
                  >{{ topic.icon }}</span>
                }
                <h3 class="text-base font-bold text-on-surface">{{ topic.name }}</h3>
              </div>
              <button
                type="button"
                class="material-symbols-outlined text-[16px] text-on-surface/20 opacity-0 group-hover:opacity-100
                       hover:text-error transition-all cursor-pointer"
                (click)="deleteTopic(topic.id)"
                [attr.aria-label]="'Eliminar ' + topic.name"
              >delete</button>
            </div>

            @if (topic.description) {
              <p class="text-xs text-on-surface/50 line-clamp-2">{{ topic.description }}</p>
            }

            <!-- Counters -->
            <div class="flex items-center gap-4 text-xs">
              <div class="flex items-center gap-1">
                <span class="material-symbols-outlined text-[14px] text-tertiary">pending</span>
                <span class="text-on-surface/60">{{ getActiveCount(topic.id) }} activas</span>
              </div>
              <div class="flex items-center gap-1">
                <span class="material-symbols-outlined text-[14px] text-success">check_circle</span>
                <span class="text-on-surface/60">{{ getDoneCount(topic.id) }} resueltas</span>
              </div>
            </div>

            <!-- Contributors -->
            @if (getContributors(topic.id).length > 0) {
              <div class="flex items-center justify-between">
                <app-avatar-stack [members]="getContributors(topic.id)" [max]="4" [size]="22" />
              </div>
            }

            <!-- Actions -->
            <div class="flex items-center gap-2 pt-1">
              <button
                type="button"
                class="flex items-center gap-1 text-xs text-on-surface/40 hover:text-primary transition-colors"
                (click)="exploreTopic(topic.id)"
              >
                <span class="material-symbols-outlined text-[14px]">explore</span>
                Explorar
              </button>
            </div>
          </div>
        }
      </div>

      <!-- Topic Intelligence -->
      @if (topicService.topics().length > 0) {
        <section class="space-y-3 pt-4 border-t border-white/5">
          <h3 class="text-xs font-bold text-on-surface/50 uppercase tracking-wider flex items-center gap-2">
            <span class="material-symbols-outlined text-[16px] text-primary">insights</span>
            Topic Intelligence
          </h3>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <!-- Most busy topic -->
            <div class="rounded-xl bg-surface-container/50 p-4 space-y-1">
              <span class="text-[10px] text-on-surface/40 uppercase tracking-wider font-semibold">Más activo</span>
              @if (busiestTopic(); as bt) {
                <p class="text-sm font-bold text-on-surface">{{ bt.name }}</p>
                <p class="text-xs text-on-surface/50">{{ bt.count }} tareas</p>
              } @else {
                <p class="text-sm text-on-surface/30">—</p>
              }
            </div>
            <!-- Avg completion -->
            <div class="rounded-xl bg-surface-container/50 p-4 space-y-1">
              <span class="text-[10px] text-on-surface/40 uppercase tracking-wider font-semibold">Promedio completado</span>
              <p class="text-sm font-bold text-on-surface">{{ avgCompletion() }}%</p>
              <p class="text-xs text-on-surface/50">entre todos los tópicos</p>
            </div>
            <!-- Top performer -->
            <div class="rounded-xl bg-surface-container/50 p-4 space-y-1">
              <span class="text-[10px] text-on-surface/40 uppercase tracking-wider font-semibold">Top performer</span>
              @if (topPerformer(); as tp) {
                <p class="text-sm font-bold text-on-surface">{{ tp.name }}</p>
                <p class="text-xs text-on-surface/50">{{ tp.doneCount }} tareas resueltas</p>
              } @else {
                <p class="text-sm text-on-surface/30">—</p>
              }
            </div>
          </div>
        </section>
      }
    </div>
  `,
})
export class TopicsManagerPage implements OnInit {
  protected readonly topicService = inject(TopicService);
  private readonly taskService = inject(TaskService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly searchQuery = signal('');
  protected readonly creatingTopic = signal(false);
  protected newTopicName = '';
  protected newTopicDesc = '';

  protected readonly filteredTopics = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    const topics = this.topicService.topics();
    if (!q) return topics;
    return topics.filter(
      (t) => t.name.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q),
    );
  });

  // Intelligence computed signals
  protected readonly busiestTopic = computed(() => {
    const topics = this.topicService.topicsWithTaskCount();
    if (topics.length === 0) return null;
    const sorted = [...topics].sort((a, b) => b.taskCount - a.taskCount);
    if (sorted[0].taskCount === 0) return null;
    return { name: sorted[0].name, count: sorted[0].taskCount };
  });

  protected readonly avgCompletion = computed(() => {
    const topics = this.topicService.topics();
    if (topics.length === 0) return 0;

    let totalDone = 0;
    let totalAll = 0;
    for (const topic of topics) {
      const tasks = this.taskService.getTasksByTopic(topic.id);
      totalAll += tasks.length;
      totalDone += tasks.filter((t) => t.status === 'done').length;
    }
    if (totalAll === 0) return 0;
    return Math.round((totalDone / totalAll) * 100);
  });

  protected readonly topPerformer = computed(() => {
    const tasks = this.taskService.tasks();
    const doneCounts = new Map<string, number>();
    for (const task of tasks) {
      if (task.status === 'done') {
        for (const ownerId of task.ownerIds) {
          doneCounts.set(ownerId, (doneCounts.get(ownerId) ?? 0) + 1);
        }
      }
    }
    if (doneCounts.size === 0) return null;

    let topId = '';
    let topCount = 0;
    for (const [id, count] of doneCounts) {
      if (count > topCount) {
        topId = id;
        topCount = count;
      }
    }
    const member = TEAM_MEMBERS_MAP.get(topId);
    return member ? { name: member.name, doneCount: topCount } : null;
  });

  ngOnInit(): void {
    if (!this.taskService.loaded()) {
      this.taskService.loadFromStorage();
    }
    if (!this.topicService.loaded()) {
      this.topicService.loadFromStorage();
    }
  }

  protected getActiveCount(topicId: string): number {
    return this.taskService
      .getTasksByTopic(topicId)
      .filter((t) => t.status !== 'done').length;
  }

  protected getDoneCount(topicId: string): number {
    return this.taskService
      .getTasksByTopic(topicId)
      .filter((t) => t.status === 'done').length;
  }

  protected getContributors(topicId: string): TeamMember[] {
    const tasks = this.taskService.getTasksByTopic(topicId);
    const ownerIds = new Set<string>();
    for (const task of tasks) {
      for (const oid of task.ownerIds) ownerIds.add(oid);
    }
    return [...ownerIds]
      .map((id) => TEAM_MEMBERS_MAP.get(id))
      .filter((m): m is TeamMember => !!m);
  }

  protected async confirmCreate(): Promise<void> {
    const name = this.newTopicName.trim();
    if (!name) return;

    const id = name.toLowerCase().replaceAll(/\s+/g, '-');
    await this.topicService.addTopic({
      id,
      name,
      description: this.newTopicDesc.trim() || undefined,
    });
    this.toastService.success(`Tópico "${name}" creado`);
    this.newTopicName = '';
    this.newTopicDesc = '';
    this.creatingTopic.set(false);
  }

  protected cancelCreate(): void {
    this.newTopicName = '';
    this.newTopicDesc = '';
    this.creatingTopic.set(false);
  }

  protected async deleteTopic(id: string): Promise<void> {
    const topic = this.topicService.getTopicById(id);
    await this.topicService.deleteTopic(id);
    this.toastService.info(`Tópico "${topic?.name}" eliminado`);
  }

  protected exploreTopic(topicId: string): void {
    // Navigate to dashboard filtered by this topic
    this.router.navigate(['/dashboard'], { queryParams: { topic: topicId } });
  }
}
