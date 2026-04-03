import { computed, inject, Injectable, signal } from '@angular/core';
import { Task, TaskStatus, Note, ReferenceUrl } from '../models/task.model';
import { StorageService } from './storage.service';
import { SupabaseService } from './supabase.service';
import { ToastService } from './toast.service';

/** Generate a short unique ID based on timestamp + random suffix. */
function generateId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 7);
  return `${timestamp}-${random}`;
}

/**
 * Reactive task management service.
 * Keeps an in-memory signal store synchronized with IndexedDB and Supabase.
 */
@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly storage = inject(StorageService);
  private readonly supabase = inject(SupabaseService);
  private readonly toast = inject(ToastService);

  /** In-memory reactive store. */
  readonly tasks = signal<Task[]>([]);

  /** Whether the initial load from IndexedDB has completed. */
  readonly loaded = signal(false);

  // ── Computed signals ─────────────────────────────

  readonly tasksByStatus = computed(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      todo: [],
      'in-progress': [],
      'in-review': [],
      blocked: [],
      done: [],
    };
    for (const task of this.tasks()) {
      grouped[task.status].push(task);
    }
    return grouped;
  });

  readonly statusCounts = computed(() => {
    const byStatus = this.tasksByStatus();
    return {
      todo: byStatus['todo'].length,
      'in-progress': byStatus['in-progress'].length,
      'in-review': byStatus['in-review'].length,
      blocked: byStatus['blocked'].length,
      done: byStatus['done'].length,
    };
  });

  readonly totalCount = computed(() => this.tasks().length);

  readonly completionPercentage = computed(() => {
    const total = this.totalCount();
    if (total === 0) return 0;
    return Math.round((this.statusCounts()['done'] / total) * 100);
  });

  // ── Lifecycle ────────────────────────────────────

  async loadFromStorage(): Promise<void> {
    // 1. Initial Load from Local Cache (IndexedDB)
    const raw = await this.storage.getAll('tasks');
    const tasks: Task[] = (raw as Array<Task & { featureIds?: string[] }>).map((t) => ({
      ...t,
      featureIds: t.featureIds ?? [],
    }));
    this.tasks.set(tasks);
    this.loaded.set(true);

    // 2. Fetch from Supabase for sync (Background)
    this.syncFromSupabase();
  }

  private async syncFromSupabase(): Promise<void> {
    try {
      const serverTasks = await this.supabase.getTasks();
      
      // Update local storage and signals with server truth
      const tasksToStore = serverTasks.map((t) => ({
        ...t,
        featureIds: t.featureIds ?? [],
      }));
      
      this.tasks.set(tasksToStore);
      
      // Save all in IDB for next reload
      for (const t of tasksToStore) {
        await this.storage.put('tasks', t);
      }
    } catch (e) {
      console.warn('Silent sync failed. App is currently offline or unreachable.');
    }
  }

  // ── Helpers ──────────────────────────────────────

  /** Safely run Supabase ops and rollback signal and DB if failed */
  private async optimisticUpsert(
    taskId: string, 
    updatedTask: Task, 
    originalTask?: Task,
    originalExists = true
  ): Promise<void> {
    // 1. Local Commit
    await this.storage.put('tasks', updatedTask);
    if (!originalExists) {
        this.tasks.update((current) => [...current, updatedTask]);
    } else {
        this.tasks.update((list) => list.map((t) => (t.id === taskId ? updatedTask : t)));
    }
    
    // 2. Server Commit
    try {
      await this.supabase.upsertTask(updatedTask);
    } catch (e) {
      this.toast.error('Sync failed. Reverting changes locally.');
      // Rollback
      if (originalExists && originalTask) {
        await this.storage.put('tasks', originalTask);
        this.tasks.update((list) => list.map((t) => (t.id === taskId ? originalTask : t)));
      } else {
        await this.storage.delete('tasks', taskId);
        this.tasks.update((list) => list.filter((t) => t.id !== taskId));
      }
    }
  }

  // ── CRUD ─────────────────────────────────────────

  async addTask(
    data: Pick<Task, 'title' | 'priority'> &
      Partial<Pick<Task, 'status' | 'topicIds' | 'featureIds' | 'ownerIds' | 'dueDate' | 'referenceUrls'>>,
  ): Promise<Task> {
    const now = new Date().toISOString();
    const task: Task = {
      id: generateId(),
      title: data.title,
      status: data.status ?? 'todo',
      topicIds: data.topicIds ?? [],
      featureIds: data.featureIds ?? [],
      ownerIds: data.ownerIds ?? [],
      dueDate: data.dueDate,
      priority: data.priority,
      notes: [],
      referenceUrls: data.referenceUrls ?? [],
      createdAt: now,
      updatedAt: now,
    };
    
    await this.optimisticUpsert(task.id, task, undefined, false);
    return task;
  }

  async updateTask(id: string, changes: Partial<Omit<Task, 'id' | 'createdAt'>>): Promise<Task | undefined> {
    const current = this.tasks().find((t) => t.id === id);
    if (!current) return undefined;

    const updated: Task = {
      ...current,
      ...changes,
      updatedAt: new Date().toISOString(),
    };
    
    await this.optimisticUpsert(id, updated, current);
    return updated;
  }

  async deleteTask(id: string): Promise<boolean> {
    const current = this.tasks().find((t) => t.id === id);
    if (!current) return false;

    // Local Optimistic Delete
    await this.storage.delete('tasks', id);
    this.tasks.update((list) => list.filter((t) => t.id !== id));

    // Server Delete
    try {
      await this.supabase.deleteTask(id);
    } catch (e) {
      this.toast.error('Could not delete task from server. Reverting.');
      await this.storage.put('tasks', current);
      this.tasks.update((list) => [...list, current]);
      return false;
    }
    
    return true;
  }

  async updateStatus(id: string, newStatus: TaskStatus, authorId = 'system'): Promise<Task | undefined> {
    const current = this.tasks().find((t) => t.id === id);
    if (!current || current.status === newStatus) return current;

    const now = new Date().toISOString();
    const historyNote: Note = {
      id: generateId(),
      content: `⚡ Estado: ${current.status} → ${newStatus}`,
      authorId,
      createdAt: now,
    };

    const updated: Task = {
      ...current,
      status: newStatus,
      notes: [...current.notes, historyNote],
      updatedAt: now,
    };
    
    await this.optimisticUpsert(id, updated, current);
    return updated;
  }

  // ── Notes ────────────────────────────────────────

  async addNote(taskId: string, content: string, authorId: string): Promise<Note | undefined> {
    const current = this.tasks().find((t) => t.id === taskId);
    if (!current) return undefined;

    const note: Note = {
      id: generateId(),
      content,
      authorId,
      createdAt: new Date().toISOString(),
    };

    const updated: Task = {
      ...current,
      notes: [...current.notes, note],
      updatedAt: new Date().toISOString(),
    };
    
    await this.optimisticUpsert(taskId, updated, current);
    return note;
  }

  // ── Reference URLs ───────────────────────────────

  async addReferenceUrl(taskId: string, title: string, url: string): Promise<ReferenceUrl | undefined> {
    const current = this.tasks().find((t) => t.id === taskId);
    if (!current) return undefined;

    const ref: ReferenceUrl = { id: generateId(), title, url };
    const updated: Task = {
      ...current,
      referenceUrls: [...current.referenceUrls, ref],
      updatedAt: new Date().toISOString(),
    };
    
    await this.optimisticUpsert(taskId, updated, current);
    return ref;
  }

  async removeReferenceUrl(taskId: string, urlId: string): Promise<boolean> {
    const current = this.tasks().find((t) => t.id === taskId);
    if (!current) return false;

    const updated: Task = {
      ...current,
      referenceUrls: current.referenceUrls.filter((r) => r.id !== urlId),
      updatedAt: new Date().toISOString(),
    };
    
    await this.optimisticUpsert(taskId, updated, current);
    return true;
  }

  // ── Owners ───────────────────────────────────────

  async addOwner(taskId: string, memberId: string): Promise<boolean> {
    const current = this.tasks().find((t) => t.id === taskId);
    if (!current || current.ownerIds.includes(memberId)) return false;

    const updated: Task = {
      ...current,
      ownerIds: [...current.ownerIds, memberId],
      updatedAt: new Date().toISOString(),
    };

    await this.optimisticUpsert(taskId, updated, current);
    return true;
  }

  async removeOwner(taskId: string, memberId: string): Promise<boolean> {
    const current = this.tasks().find((t) => t.id === taskId);
    if (!current?.ownerIds.includes(memberId)) return false;

    const updated: Task = {
      ...current,
      ownerIds: current.ownerIds.filter((id) => id !== memberId),
      updatedAt: new Date().toISOString(),
    };
    
    await this.optimisticUpsert(taskId, updated, current);
    return true;
  }

  // ── Query helpers ────────────────────────────────

  getTasksByTopic(topicId: string): Task[] {
    return this.tasks().filter((t) => t.topicIds.includes(topicId));
  }

  getTasksByOwner(ownerId: string): Task[] {
    return this.tasks().filter((t) => t.ownerIds.includes(ownerId));
  }

  searchTasks(query: string): Task[] {
    const q = query.toLowerCase().trim();
    if (!q) return this.tasks();
    return this.tasks().filter((t) => t.title.toLowerCase().includes(q));
  }

  getTaskById(id: string): Task | undefined {
    return this.tasks().find((t) => t.id === id);
  }
}
