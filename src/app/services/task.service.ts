import { computed, inject, Injectable, signal } from '@angular/core';
import { Task, TaskStatus, Note, ReferenceUrl } from '../models/task.model';
import { StorageService } from './storage.service';

/** Generate a short unique ID based on timestamp + random suffix. */
function generateId(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 7);
  return `${timestamp}-${random}`;
}

/**
 * Reactive task management service.
 * Keeps an in-memory signal store synchronized with IndexedDB.
 */
@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly storage = inject(StorageService);

  /** In-memory reactive store. */
  readonly tasks = signal<Task[]>([]);

  /** Whether the initial load from IndexedDB has completed. */
  readonly loaded = signal(false);

  // ── Computed signals ─────────────────────────────

  /** Tasks grouped by status. */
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

  /** Count of tasks by status. */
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

  /** Total task count. */
  readonly totalCount = computed(() => this.tasks().length);

  /** Percentage of tasks that are done. */
  readonly completionPercentage = computed(() => {
    const total = this.totalCount();
    if (total === 0) return 0;
    return Math.round((this.statusCounts()['done'] / total) * 100);
  });

  // ── Lifecycle ────────────────────────────────────

  /** Load all tasks from IndexedDB into memory. Call once at app startup. */
  async loadFromStorage(): Promise<void> {
    const raw = await this.storage.getAll('tasks');
    // Normalize legacy tasks that may not have featureIds (DB migration)
    const tasks: Task[] = (raw as Array<Task & { featureIds?: string[] }>).map((t) => ({
      ...t,
      featureIds: t.featureIds ?? [],
    }));
    this.tasks.set(tasks);
    this.loaded.set(true);
  }

  // ── CRUD ─────────────────────────────────────────

  /** Create a new task with auto-generated ID and timestamps. */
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
    await this.storage.put('tasks', task);
    this.tasks.update((current) => [...current, task]);
    return task;
  }

  /** Update a task with a partial payload. */
  async updateTask(id: string, changes: Partial<Omit<Task, 'id' | 'createdAt'>>): Promise<Task | undefined> {
    const current = this.tasks().find((t) => t.id === id);
    if (!current) return undefined;

    const updated: Task = {
      ...current,
      ...changes,
      updatedAt: new Date().toISOString(),
    };
    await this.storage.put('tasks', updated);
    this.tasks.update((list) => list.map((t) => (t.id === id ? updated : t)));
    return updated;
  }

  /** Delete a task by ID. */
  async deleteTask(id: string): Promise<boolean> {
    const exists = this.tasks().some((t) => t.id === id);
    if (!exists) return false;

    await this.storage.delete('tasks', id);
    this.tasks.update((list) => list.filter((t) => t.id !== id));
    return true;
  }

  /**
   * Update a task's status and automatically create a history note.
   * This is the "agile 1-click status change" from the plan.
   */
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
    await this.storage.put('tasks', updated);
    this.tasks.update((list) => list.map((t) => (t.id === id ? updated : t)));
    return updated;
  }

  // ── Notes ────────────────────────────────────────

  /** Add a note to a task with automatic timestamp. */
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
    await this.storage.put('tasks', updated);
    this.tasks.update((list) => list.map((t) => (t.id === taskId ? updated : t)));
    return note;
  }

  // ── Reference URLs ───────────────────────────────

  /** Add a reference URL to a task. */
  async addReferenceUrl(taskId: string, title: string, url: string): Promise<ReferenceUrl | undefined> {
    const current = this.tasks().find((t) => t.id === taskId);
    if (!current) return undefined;

    const ref: ReferenceUrl = { id: generateId(), title, url };
    const updated: Task = {
      ...current,
      referenceUrls: [...current.referenceUrls, ref],
      updatedAt: new Date().toISOString(),
    };
    await this.storage.put('tasks', updated);
    this.tasks.update((list) => list.map((t) => (t.id === taskId ? updated : t)));
    return ref;
  }

  /** Remove a reference URL from a task. */
  async removeReferenceUrl(taskId: string, urlId: string): Promise<boolean> {
    const current = this.tasks().find((t) => t.id === taskId);
    if (!current) return false;

    const updated: Task = {
      ...current,
      referenceUrls: current.referenceUrls.filter((r) => r.id !== urlId),
      updatedAt: new Date().toISOString(),
    };
    await this.storage.put('tasks', updated);
    this.tasks.update((list) => list.map((t) => (t.id === taskId ? updated : t)));
    return true;
  }

  // ── Owners ───────────────────────────────────────

  /** Add an owner to a task. */
  async addOwner(taskId: string, memberId: string): Promise<boolean> {
    const current = this.tasks().find((t) => t.id === taskId);
    if (!current || current.ownerIds.includes(memberId)) return false;

    const updated: Task = {
      ...current,
      ownerIds: [...current.ownerIds, memberId],
      updatedAt: new Date().toISOString(),
    };
    await this.storage.put('tasks', updated);
    this.tasks.update((list) => list.map((t) => (t.id === taskId ? updated : t)));
    return true;
  }

  /** Remove an owner from a task. */
  async removeOwner(taskId: string, memberId: string): Promise<boolean> {
    const current = this.tasks().find((t) => t.id === taskId);
    if (!current?.ownerIds.includes(memberId)) return false;

    const updated: Task = {
      ...current,
      ownerIds: current.ownerIds.filter((id) => id !== memberId),
      updatedAt: new Date().toISOString(),
    };
    await this.storage.put('tasks', updated);
    this.tasks.update((list) => list.map((t) => (t.id === taskId ? updated : t)));
    return true;
  }

  // ── Query helpers ────────────────────────────────

  /** Get tasks filtered by a specific topic. */
  getTasksByTopic(topicId: string): Task[] {
    return this.tasks().filter((t) => t.topicIds.includes(topicId));
  }

  /** Get tasks filtered by a specific owner. */
  getTasksByOwner(ownerId: string): Task[] {
    return this.tasks().filter((t) => t.ownerIds.includes(ownerId));
  }

  /** Search tasks by title (case-insensitive). */
  searchTasks(query: string): Task[] {
    const q = query.toLowerCase().trim();
    if (!q) return this.tasks();
    return this.tasks().filter((t) => t.title.toLowerCase().includes(q));
  }

  /** Get a single task by ID. */
  getTaskById(id: string): Task | undefined {
    return this.tasks().find((t) => t.id === id);
  }
}
