import { TestBed } from '@angular/core/testing';
import { TopicService } from './topic.service';
import { TaskService } from './task.service';
import { StorageService } from './storage.service';
import { SupabaseService } from './supabase.service';
import { ToastService } from './toast.service';
import { DEFAULT_TOPICS } from '../data/topics.data';
import { Topic } from '../models/topic.model';
import { vi } from 'vitest';

describe('TopicService', () => {
  let service: TopicService;
  let taskService: TaskService;
  let storage: StorageService;
  let supabaseSpy: any;
  let toastSpy: any;

  beforeEach(async () => {
    supabaseSpy = {
      getTasks: vi.fn().mockResolvedValue([]),
      upsertTask: vi.fn().mockResolvedValue({}),
      deleteTask: vi.fn().mockResolvedValue(undefined)
    };

    toastSpy = {
      error: vi.fn(),
      success: vi.fn(),
      info: vi.fn(),
      warning: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: SupabaseService, useValue: supabaseSpy },
        { provide: ToastService, useValue: toastSpy }
      ]
    });

    storage = TestBed.inject(StorageService);
    taskService = TestBed.inject(TaskService);
    service = TestBed.inject(TopicService);
    await storage.destroyDatabase();
    service.topics.set([]);
    service.loaded.set(false);
    taskService.tasks.set([]);
  });

  afterEach(async () => {
    await storage.destroyDatabase();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ── loadFromStorage / seed ───────────────────

  it('should seed DEFAULT_TOPICS when DB is empty', async () => {
    await service.loadFromStorage();
    expect(service.topics()).toHaveLength(DEFAULT_TOPICS.length);
    expect(service.loaded()).toBe(true);
  });

  it('should load existing topics without re-seeding', async () => {
    const custom: Topic = { id: 'custom-1', name: 'Custom Topic' };
    await storage.put('topics', custom);
    await service.loadFromStorage();
    expect(service.topics()).toHaveLength(1);
    expect(service.topics()[0].name).toBe('Custom Topic');
  });

  // ── addTopic ─────────────────────────────────

  it('should add a topic', async () => {
    const topic: Topic = { id: 'new-1', name: 'New Topic', icon: 'bug_report', color: '#ff0000' };
    const result = await service.addTopic(topic);
    expect(result).toEqual(topic);
    expect(service.topics()).toHaveLength(1);

    const stored = await storage.getById('topics', 'new-1');
    expect(stored?.name).toBe('New Topic');
  });

  // ── updateTopic ──────────────────────────────

  it('should update a topic', async () => {
    await service.addTopic({ id: 'up-1', name: 'Original' });
    const updated = await service.updateTopic('up-1', { name: 'Updated' });
    expect(updated?.name).toBe('Updated');
    expect(service.topics()[0].name).toBe('Updated');
  });

  it('should return undefined when updating non-existent topic', async () => {
    const result = await service.updateTopic('ghost', { name: 'Nope' });
    expect(result).toBeUndefined();
  });

  // ── deleteTopic ──────────────────────────────

  it('should delete a topic', async () => {
    await service.addTopic({ id: 'del-1', name: 'Doomed' });
    const result = await service.deleteTopic('del-1');
    expect(result).toBe(true);
    expect(service.topics()).toHaveLength(0);

    const stored = await storage.getById('topics', 'del-1');
    expect(stored).toBeUndefined();
  });

  it('should return false when deleting non-existent topic', async () => {
    const result = await service.deleteTopic('ghost');
    expect(result).toBe(false);
  });

  // ── getTopicById ─────────────────────────────

  it('should get a topic by ID', async () => {
    await service.addTopic({ id: 'find-1', name: 'Findable' });
    const found = service.getTopicById('find-1');
    expect(found?.name).toBe('Findable');
  });

  it('should return undefined for non-existent topic', () => {
    expect(service.getTopicById('ghost')).toBeUndefined();
  });

  // ── topicsWithTaskCount ──────────────────────

  it('should compute topics with task counts', async () => {
    await service.addTopic({ id: 'tp-1', name: 'Bugs' });
    await service.addTopic({ id: 'tp-2', name: 'Features' });

    await taskService.addTask({ title: 'Bug 1', priority: 'high', topicIds: ['tp-1'] });
    await taskService.addTask({ title: 'Bug 2', priority: 'medium', topicIds: ['tp-1'] });
    await taskService.addTask({ title: 'Feature 1', priority: 'low', topicIds: ['tp-2'] });

    const enriched = service.topicsWithTaskCount();
    expect(enriched).toHaveLength(2);

    const bugs = enriched.find((t) => t.id === 'tp-1');
    expect(bugs?.taskCount).toBe(2);

    const features = enriched.find((t) => t.id === 'tp-2');
    expect(features?.taskCount).toBe(1);
  });

  it('should return 0 task count for topics with no tasks', async () => {
    await service.addTopic({ id: 'empty-1', name: 'Empty' });
    const enriched = service.topicsWithTaskCount();
    expect(enriched[0].taskCount).toBe(0);
  });

  // ── totalCount ───────────────────────────────

  it('should compute totalCount', async () => {
    expect(service.totalCount()).toBe(0);
    await service.addTopic({ id: 'tc-1', name: 'One' });
    expect(service.totalCount()).toBe(1);
    await service.addTopic({ id: 'tc-2', name: 'Two' });
    expect(service.totalCount()).toBe(2);
  });
});
