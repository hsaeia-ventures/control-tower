import { computed, inject, Injectable, signal } from '@angular/core';
import { Topic } from '../models/topic.model';
import { DEFAULT_TOPICS } from '../data/topics.data';
import { StorageService } from './storage.service';
import { TaskService } from './task.service';

/**
 * Reactive topic management service.
 * Pre-seeds default topics on first run. Keeps signal store in sync with IndexedDB.
 */
@Injectable({ providedIn: 'root' })
export class TopicService {
  private readonly storage = inject(StorageService);
  private readonly taskService = inject(TaskService);

  /** In-memory reactive store. */
  readonly topics = signal<Topic[]>([]);

  /** Whether the initial load has completed. */
  readonly loaded = signal(false);

  /** Topics enriched with their task count. */
  readonly topicsWithTaskCount = computed(() => {
    const tasks = this.taskService.tasks();
    return this.topics().map((topic) => ({
      ...topic,
      taskCount: tasks.filter((t) => t.topicIds.includes(topic.id)).length,
    }));
  });

  /** Total topic count. */
  readonly totalCount = computed(() => this.topics().length);

  // ── Lifecycle ────────────────────────────────────

  /**
   * Load topics from IndexedDB. If none exist, seed with DEFAULT_TOPICS.
   * Call once at app startup, after TaskService.loadFromStorage().
   */
  async loadFromStorage(): Promise<void> {
    let topics = await this.storage.getAll('topics');

    if (topics.length === 0) {
      await this.storage.putMany('topics', [...DEFAULT_TOPICS]);
      topics = [...DEFAULT_TOPICS];
    }

    this.topics.set(topics);
    this.loaded.set(true);
  }

  // ── CRUD ─────────────────────────────────────────

  /** Add a new topic. */
  async addTopic(topic: Topic): Promise<Topic> {
    await this.storage.put('topics', topic);
    this.topics.update((current) => [...current, topic]);
    return topic;
  }

  /** Update an existing topic. */
  async updateTopic(id: string, changes: Partial<Omit<Topic, 'id'>>): Promise<Topic | undefined> {
    const current = this.topics().find((t) => t.id === id);
    if (!current) return undefined;

    const updated: Topic = { ...current, ...changes };
    await this.storage.put('topics', updated);
    this.topics.update((list) => list.map((t) => (t.id === id ? updated : t)));
    return updated;
  }

  /** Delete a topic by ID. */
  async deleteTopic(id: string): Promise<boolean> {
    const exists = this.topics().some((t) => t.id === id);
    if (!exists) return false;

    await this.storage.delete('topics', id);
    this.topics.update((list) => list.filter((t) => t.id !== id));
    return true;
  }

  /** Get a single topic by ID. */
  getTopicById(id: string): Topic | undefined {
    return this.topics().find((t) => t.id === id);
  }
}
