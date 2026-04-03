import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../services/task.service';
import { TopicService } from '../../services/topic.service';
import { FeatureService } from '../../services/feature.service';
import { ToastService } from '../../services/toast.service';
import { TEAM_MEMBERS } from '../../data/team.data';
import { Priority, Role } from '../../models';
import {
  AvatarComponent,
  PriorityBadgeComponent,
  UrlListComponent,
} from '../../components';
import type { UrlPayload, UrlEditPayload } from '../../components';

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
      <!-- Funcionalidad selector -->
      <div class="space-y-3">
        <label class="text-xs font-bold text-on-surface/50 uppercase tracking-wider">Funcionalidad</label>

        <!-- Selected features pills -->
        @if (selectedFeatureIds().size > 0) {
          <div class="flex flex-wrap gap-1.5">
            @for (fId of selectedFeatureIds(); track fId) {
              @let feat = featureService.getFeatureById(fId);
              @if (feat) {
                <span
                  class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium
                         bg-amber-400/15 text-amber-200/80 border border-amber-400/20"
                  [title]="feat.id"
                >
                  <span class="material-symbols-outlined text-[11px] leading-none opacity-60">bolt</span>
                  {{ feat.name }}
                  <button
                    type="button"
                    class="material-symbols-outlined text-[12px] opacity-50 hover:opacity-100 transition-opacity cursor-pointer"
                    (click)="toggleFeature(fId)"
                  >close</button>
                </span>
              }
            }
          </div>
        }

        <!-- Search + scrollable list -->
        <div class="space-y-2">
          <input
            type="text"
            class="w-full bg-surface-container text-sm text-on-surface rounded-lg px-3 py-1.5
                   placeholder:text-on-surface/40 border border-white/8 focus:border-primary/40
                   outline-none transition-colors"
            placeholder="Buscar funcionalidad o ID..."
            [value]="featureSearch()"
            (input)="featureSearch.set($any($event.target).value)"
          />
          <div class="max-h-44 overflow-y-auto flex flex-wrap gap-2 p-2
                      rounded-xl bg-surface-container-lowest border border-white/5">
            @for (feat of filteredFeatures(); track feat.id) {
              <button
                type="button"
                class="px-2.5 py-1 rounded-full text-xs font-medium transition-all"
                [class]="selectedFeatureIds().has(feat.id)
                  ? 'bg-amber-400/20 text-amber-200 border border-amber-400/30'
                  : 'bg-surface-container text-on-surface/50 border border-transparent hover:border-white/10'"
                [title]="feat.id"
                (click)="toggleFeature(feat.id)"
              >{{ feat.name }}</button>
            }
            @if (filteredFeatures().length === 0) {
              <p class="text-xs text-on-surface/30 px-1 py-1">Sin resultados.</p>
            }
          </div>
        </div>

        <!-- Add new feature -->
        @if (addingFeature()) {
          <div class="flex flex-col gap-1.5 rounded-xl border border-white/8 bg-surface-container-lowest p-3">
            <input
              type="text"
              class="rounded-lg bg-surface-container px-3 py-1.5 text-sm text-on-surface
                     placeholder:text-on-surface/40 border border-white/8 focus:border-primary/40
                     outline-none transition-colors"
              placeholder="ID funcional (ej: TD_WPE_0999)"
              [(ngModel)]="newFeatureId"
            />
            <input
              type="text"
              class="rounded-lg bg-surface-container px-3 py-1.5 text-sm text-on-surface
                     placeholder:text-on-surface/40 border border-white/8 focus:border-primary/40
                     outline-none transition-colors"
              placeholder="Nombre de la funcionalidad"
              [(ngModel)]="newFeatureName"
              (keydown.enter)="confirmNewFeature()"
              (keydown.escape)="addingFeature.set(false)"
            />
            <div class="flex gap-2 justify-end mt-1">
              <button
                type="button"
                class="text-xs text-on-surface/50 hover:text-on-surface/80 transition-colors px-2 py-1"
                (click)="addingFeature.set(false)"
              >Cancelar</button>
              <button
                type="button"
                class="inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-semibold
                       bg-primary/20 text-primary hover:bg-primary/30 transition-colors"
                (click)="confirmNewFeature()"
              >
                <span class="material-symbols-outlined text-[13px] leading-none">add</span>
                Agregar
              </button>
            </div>
          </div>
        } @else {
          <button
            type="button"
            class="inline-flex items-center gap-1.5 text-xs text-on-surface/50
                   hover:text-primary transition-colors w-fit"
            (click)="addingFeature.set(true)"
          >
            <span class="material-symbols-outlined text-[15px] leading-none">add_circle</span>
            Nueva funcionalidad
          </button>
        }
      </div>
      <!-- Reference URLs -->
      <div class="space-y-3">
        <label class="text-xs font-bold text-on-surface/50 uppercase tracking-wider">Reference URLs</label>
        <app-url-list
          [urls]="referenceUrls()"
          (urlAdd)="addUrl($event)"
          (urlRemove)="removeUrl($event)"
          (urlEdit)="onEditUrl($event)"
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
  protected readonly featureService = inject(FeatureService);
  private readonly taskService = inject(TaskService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  protected title = '';
  protected dueDate = '';
  protected newTopicName = '';
  protected newFeatureName = '';
  protected newFeatureId = '';

  protected readonly selectedTopicIds = signal(new Set<string>());
  protected readonly selectedOwnerIds = signal(new Set<string>());
  protected readonly selectedFeatureIds = signal(new Set<string>());
  protected readonly selectedPriority = signal<Priority>('medium');
  protected readonly addingTopic = signal(false);
  protected readonly addingFeature = signal(false);
  protected readonly featureSearch = signal('');
  protected readonly referenceUrls = signal<{ id: string; title: string; url: string }[]>([]);

  protected readonly filteredFeatures = computed(() => {
    const search = this.featureSearch().toLowerCase().trim();
    if (!search) return this.featureService.features();
    return this.featureService.features().filter(
      (f) => f.name.toLowerCase().includes(search) || f.id.toLowerCase().includes(search),
    );
  });

  protected readonly roles: Role[] = ['TL', 'Dev', 'QA'];
  protected readonly priorities: Priority[] = ['high', 'medium', 'low'];

  ngOnInit(): void {
    if (!this.topicService.loaded()) {
      this.topicService.loadFromStorage();
    }
    if (!this.featureService.loaded()) {
      this.featureService.loadFromStorage();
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

  protected toggleFeature(id: string): void {
    this.selectedFeatureIds.update((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  protected async confirmNewFeature(): Promise<void> {
    const id = this.newFeatureId.trim();
    const name = this.newFeatureName.trim();
    if (!id || !name) return;

    await this.featureService.addFeature({ id, name });
    this.selectedFeatureIds.update((set) => new Set(set).add(id));
    this.newFeatureId = '';
    this.newFeatureName = '';
    this.addingFeature.set(false);
  }

  protected addUrl(payload: UrlPayload): void {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    this.referenceUrls.update((list) => [...list, { id, ...payload }]);
  }

  protected removeUrl(id: string): void {
    this.referenceUrls.update((list) => list.filter((u) => u.id !== id));
  }

  protected onEditUrl(payload: UrlEditPayload): void {
    this.referenceUrls.update((list) =>
      list.map((u) => (u.id === payload.id ? { ...u, title: payload.title, url: payload.url } : u))
    );
  }

  protected async submit(): Promise<void> {
    if (!this.title.trim()) return;

    await this.taskService.addTask({
      title: this.title.trim(),
      priority: this.selectedPriority(),
      topicIds: [...this.selectedTopicIds()],
      featureIds: [...this.selectedFeatureIds()],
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
