import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../services/task.service';
import { TopicService } from '../../services/topic.service';
import { ToastService } from '../../services/toast.service';
import { TEAM_MEMBERS } from '../../data/team.data';
import { Priority, Role } from '../../models';
import {
  AvatarComponent,
  PriorityBadgeComponent,
  UrlListComponent,
} from '../../components';
import type { UrlPayload } from '../../components';

interface NewUrl {
  title: string;
  url: string;
}

@Component({
  selector: 'app-task-create',
  standalone: true,
  imports: [
    FormsModule,
    AvatarComponent,
    PriorityBadgeComponent,
    UrlListComponent,
  ],
  template: `
    <div class="max-w-2xl mx-auto space-y-8 pb-8">
      <!-- Header -->
      <div class="space-y-1">
        <p class="text-primary font-bold tracking-widest text-[10px] uppercase">Create</p>
        <h2 class="text-4xl font-extrabold font-headline tracking-tight">New Task</h2>
        <p class="text-on-surface-variant/60 text-sm">Focus on essential outcomes.</p>
      </div>

      <!-- Title -->
      <div class="space-y-2">
        <input
          type="text"
          class="w-full bg-transparent text-2xl font-bold font-headline text-on-surface
                 placeholder:text-on-surface/20 border-b-2 border-white/10
                 focus:border-primary/60 outline-none py-2 transition-colors"
          placeholder="Task title..."
          [(ngModel)]="title"
          (keydown.control.enter)="submit()"
          (keydown.meta.enter)="submit()"
          #titleInput
          autofocus
        />
      </div>

      <!-- Topic selector -->
      <div class="space-y-3">
        <label class="text-xs font-bold text-on-surface/50 uppercase tracking-wider">Tópicos</label>
        <div class="flex flex-wrap gap-2">
          @for (topic of topicService.topics(); track topic.id) {
            <button
              type="button"
              class="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
              [class]="selectedTopicIds().has(topic.id)
                ? 'bg-primary/20 text-primary border border-primary/30'
                : 'bg-surface-container text-on-surface/50 border border-transparent hover:border-white/10'"
              (click)="toggleTopic(topic.id)"
            >
              @if (topic.icon) {
                <span class="material-symbols-outlined text-[13px] mr-1 align-middle">{{ topic.icon }}</span>
              }
              {{ topic.name }}
            </button>
          }

          <!-- New topic inline -->
          @if (addingTopic()) {
            <div class="flex items-center gap-1.5">
              <input
                type="text"
                class="bg-surface-container-lowest text-sm text-on-surface rounded-lg px-3 py-1.5
                       border border-white/8 focus:border-primary/40 outline-none w-40"
                placeholder="Nombre del tópico"
                [(ngModel)]="newTopicName"
                (keydown.enter)="confirmNewTopic()"
                (keydown.escape)="addingTopic.set(false)"
                #newTopicInput
              />
              <button
                type="button"
                class="text-xs text-primary hover:text-primary/80"
                (click)="confirmNewTopic()"
              >✓</button>
              <button
                type="button"
                class="text-xs text-on-surface/40 hover:text-on-surface/80"
                (click)="addingTopic.set(false)"
              >✗</button>
            </div>
          } @else {
            <button
              type="button"
              class="px-3 py-1.5 rounded-full text-xs font-medium
                     border border-dashed border-white/15 text-on-surface/40
                     hover:border-primary/30 hover:text-primary transition-colors"
              (click)="addingTopic.set(true)"
            >
              <span class="material-symbols-outlined text-[13px] mr-0.5 align-middle">add</span>
              Nuevo
            </button>
          }
        </div>
      </div>

      <!-- Reference URLs -->
      <div class="space-y-3">
        <label class="text-xs font-bold text-on-surface/50 uppercase tracking-wider">Reference URLs</label>
        <app-url-list
          [urls]="referenceUrls()"
          (urlAdd)="addUrl($event)"
          (urlRemove)="removeUrl($event)"
        />
      </div>

      <!-- Team assignment -->
      <div class="space-y-3">
        <label class="text-xs font-bold text-on-surface/50 uppercase tracking-wider">Asignar equipo</label>
        @for (role of roles; track role) {
          <div class="space-y-2">
            <span class="text-[11px] text-on-surface/40 font-semibold uppercase">{{ role }}</span>
            <div class="flex flex-wrap gap-2">
              @for (member of membersByRole(role); track member.id) {
                <button
                  type="button"
                  class="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all"
                  [class]="selectedOwnerIds().has(member.id)
                    ? 'bg-' + roleClass(role) + '/10 border border-' + roleClass(role) + '/30 text-on-surface'
                    : 'bg-surface-container border border-transparent text-on-surface/50 hover:border-white/10'"
                  (click)="toggleOwner(member.id)"
                >
                  <app-avatar [shortName]="member.shortName" [role]="member.role" [size]="22" [label]="member.name" />
                  {{ member.name }}
                  @if (selectedOwnerIds().has(member.id)) {
                    <span class="material-symbols-outlined text-[14px] text-success ml-auto">check_circle</span>
                  }
                </button>
              }
            </div>
          </div>
        }
      </div>

      <!-- Priority -->
      <div class="space-y-3">
        <label class="text-xs font-bold text-on-surface/50 uppercase tracking-wider">Prioridad</label>
        <div class="flex gap-2">
          @for (p of priorities; track p) {
            <button
              type="button"
              class="px-4 py-2 rounded-xl text-xs font-semibold transition-all"
              [class]="selectedPriority() === p
                ? 'ring-2 ring-primary/50 bg-surface-container-highest text-on-surface'
                : 'bg-surface-container text-on-surface/50 hover:text-on-surface/80'"
              (click)="selectedPriority.set(p)"
            >
              <app-priority-badge [priority]="p" />
            </button>
          }
        </div>
      </div>

      <!-- Due date -->
      <div class="space-y-3">
        <label class="text-xs font-bold text-on-surface/50 uppercase tracking-wider">Fecha límite (opcional)</label>
        <input
          type="date"
          class="bg-surface-container text-on-surface text-sm rounded-xl px-4 py-2
                 border border-white/8 focus:border-primary/40 outline-none transition-colors"
          [(ngModel)]="dueDate"
        />
      </div>

      <!-- Footer actions -->
      <div class="flex items-center justify-between pt-4 border-t border-white/5">
        <button
          type="button"
          class="text-sm text-on-surface/40 hover:text-on-surface/80 transition-colors"
          (click)="discard()"
        >Descartar</button>
        <div class="flex items-center gap-3">
          <span class="text-[11px] text-on-surface/30 hidden sm:block">Ctrl+Enter</span>
          <button
            type="button"
            class="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm
                   text-surface-container-lowest transition-transform hover:scale-105 active:scale-95
                   disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
            style="background: linear-gradient(135deg, #bac3ff 0%, #4453a7 100%);"
            [disabled]="!title.trim()"
            (click)="submit()"
          >
            <span class="material-symbols-outlined text-[18px]">rocket_launch</span>
            Inicializar Task
          </button>
        </div>
      </div>
    </div>
  `,
})
export class TaskCreatePage implements OnInit {
  protected readonly topicService = inject(TopicService);
  private readonly taskService = inject(TaskService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  protected title = '';
  protected dueDate = '';
  protected newTopicName = '';

  protected readonly selectedTopicIds = signal(new Set<string>());
  protected readonly selectedOwnerIds = signal(new Set<string>());
  protected readonly selectedPriority = signal<Priority>('medium');
  protected readonly addingTopic = signal(false);
  protected readonly referenceUrls = signal<{ id: string; title: string; url: string }[]>([]);

  protected readonly roles: Role[] = ['TL', 'Dev', 'QA'];
  protected readonly priorities: Priority[] = ['high', 'medium', 'low'];

  ngOnInit(): void {
    if (!this.topicService.loaded()) {
      this.topicService.loadFromStorage();
    }
    if (!this.taskService.loaded()) {
      this.taskService.loadFromStorage();
    }
  }

  protected membersByRole(role: Role) {
    return TEAM_MEMBERS.filter((m) => m.role === role);
  }

  protected roleClass(role: Role): string {
    if (role === 'TL') return 'primary';
    if (role === 'Dev') return 'tertiary';
    return 'success';
  }

  protected toggleTopic(id: string): void {
    this.selectedTopicIds.update((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  protected toggleOwner(id: string): void {
    this.selectedOwnerIds.update((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  protected async confirmNewTopic(): Promise<void> {
    const name = this.newTopicName.trim();
    if (!name) return;

    const id = name.toLowerCase().replaceAll(/\s+/g, '-');
    await this.topicService.addTopic({ id, name });
    this.selectedTopicIds.update((set) => new Set(set).add(id));
    this.newTopicName = '';
    this.addingTopic.set(false);
  }

  protected addUrl(payload: UrlPayload): void {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    this.referenceUrls.update((list) => [...list, { id, ...payload }]);
  }

  protected removeUrl(id: string): void {
    this.referenceUrls.update((list) => list.filter((u) => u.id !== id));
  }

  protected async submit(): Promise<void> {
    if (!this.title.trim()) return;

    await this.taskService.addTask({
      title: this.title.trim(),
      priority: this.selectedPriority(),
      topicIds: [...this.selectedTopicIds()],
      ownerIds: [...this.selectedOwnerIds()],
      dueDate: this.dueDate || undefined,
      referenceUrls: this.referenceUrls(),
    });

    this.toastService.success('Tarea creada exitosamente');
    this.router.navigate(['/dashboard']);
  }

  protected discard(): void {
    this.router.navigate(['/dashboard']);
  }
}
