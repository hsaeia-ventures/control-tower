import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { TaskService } from './task.service';
import { StorageService } from './storage.service';
import { SupabaseService } from './supabase.service';
import { ToastService } from './toast.service';
import { Task } from '../models/task.model';
import { vi, MockInstance } from 'vitest';

describe('TaskService', () => {
  let service: TaskService;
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
    service = TestBed.inject(TaskService);
    await storage.destroyDatabase();
    service.tasks.set([]);
    service.loaded.set(false);
  });

  afterEach(async () => {
    await storage.destroyDatabase();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ── loadFromStorage ──────────────────────────

  it('should load tasks from IndexedDB', async () => {
    const now = new Date().toISOString();
    const task: Task = {
      id: 'load-1',
      title: 'Stored task',
      status: 'todo',
      priority: 'high',
      topicIds: [],
      featureIds: [],
      ownerIds: [],
      notes: [],
      referenceUrls: [],
      createdAt: now,
      updatedAt: now,
    };
    await storage.put('tasks', task);
    await service.loadFromStorage();
    expect(service.tasks()).toHaveLength(1);
    expect(service.tasks()[0].title).toBe('Stored task');
    expect(service.loaded()).toBe(true);
  });

  it('should set loaded to true even with empty DB', async () => {
    await service.loadFromStorage();
    expect(service.loaded()).toBe(true);
    expect(service.tasks()).toHaveLength(0);
  });

  it('should sync tasks from Supabase after loading from local storage', fakeAsync(() => {
    const serverTask = { id: 'server-1', title: 'Server task', status: 'todo' } as Task;
    supabaseSpy.getTasks.mockResolvedValue([serverTask]);
    
    service.loadFromStorage();
    tick(); // allow promises to resolve
    
    expect(supabaseSpy.getTasks).toHaveBeenCalled();
    expect(service.tasks()).toHaveLength(1);
    expect(service.tasks()[0].title).toBe('Server task');
  }));

  // ── addTask ──────────────────────────────────

  it('should add a task with auto-generated ID and timestamps', async () => {
    const task = await service.addTask({ title: 'New task', priority: 'high' });
    expect(task.id).toBeTruthy();
    expect(task.title).toBe('New task');
    expect(task.status).toBe('todo');
    expect(task.priority).toBe('high');
    expect(task.createdAt).toBeTruthy();
    expect(task.updatedAt).toBeTruthy();
    expect(service.tasks()).toHaveLength(1);

    // Verify persisted to IndexedDB
    const stored = await storage.getById('tasks', task.id);
    expect(stored?.title).toBe('New task');
  });

  it('should respect provided optional fields when adding', async () => {
    const task = await service.addTask({
      title: 'Custom',
      priority: 'low',
      status: 'in-progress',
      ownerIds: ['member-1'],
      topicIds: ['topic-1'],
    });
    expect(task.status).toBe('in-progress');
    expect(task.ownerIds).toEqual(['member-1']);
    expect(task.topicIds).toEqual(['topic-1']);
  });

  // ── updateTask ───────────────────────────────

  it('should update a task and refresh updatedAt', async () => {
    const task = await service.addTask({ title: 'Original', priority: 'medium' });
    const originalUpdatedAt = task.updatedAt;

    // Small delay to ensure different timestamp
    await new Promise((r) => setTimeout(r, 10));
    const updated = await service.updateTask(task.id, { title: 'Modified' });

    expect(updated?.title).toBe('Modified');
    expect(updated?.updatedAt).not.toBe(originalUpdatedAt);
    expect(service.tasks()[0].title).toBe('Modified');
  });

  it('should return undefined when updating non-existent task', async () => {
    const result = await service.updateTask('ghost', { title: 'Nope' });
    expect(result).toBeUndefined();
  });

  // ── deleteTask ───────────────────────────────

  it('should delete a task and remove from memory', async () => {
    const task = await service.addTask({ title: 'Doomed', priority: 'low' });
    const result = await service.deleteTask(task.id);
    expect(result).toBe(true);
    expect(service.tasks()).toHaveLength(0);

    const stored = await storage.getById('tasks', task.id);
    expect(stored).toBeUndefined();
  });

  it('should return false when deleting non-existent task', async () => {
    const result = await service.deleteTask('ghost');
    expect(result).toBe(false);
  });

  // ── updateStatus ─────────────────────────────

  it('should update status and create a history note', async () => {
    const task = await service.addTask({ title: 'Status change', priority: 'medium' });
    const updated = await service.updateStatus(task.id, 'in-progress');

    expect(updated?.status).toBe('in-progress');
    expect(updated?.notes).toHaveLength(1);
    expect(updated?.notes[0].content).toContain('⚡ Estado: todo → in-progress');
    expect(updated?.notes[0].authorId).toBe('system');
  });

  it('should not create a note when status is the same', async () => {
    const task = await service.addTask({ title: 'Same status', priority: 'low' });
    const result = await service.updateStatus(task.id, 'todo');
    expect(result?.notes).toHaveLength(0);
  });

  it('should allow a custom authorId for status change', async () => {
    const task = await service.addTask({ title: 'Custom author', priority: 'high' });
    const updated = await service.updateStatus(task.id, 'done', 'jesus-c');
    expect(updated?.notes[0].authorId).toBe('jesus-c');
  });

  it('should rollback local changes and show toast when Supabase upsert fails', fakeAsync(async () => {
    const task = await service.addTask({ title: 'Robust task', priority: 'medium' });
    
    // Setup failure
    supabaseSpy.upsertTask.mockRejectedValue(new Error('Network error'));
    
    // Perform updateStatus and wait for local to update
    const p = service.updateStatus(task.id, 'done');
    
    // Trigger tick for the promise inside optimisticUpsert
    tick();
    await p;

    // Check we rolled back
    expect(toastSpy.error).toHaveBeenCalled();
    expect(service.tasks()[0].status).toBe('todo'); // the original state
  }));

  // ── addNote ──────────────────────────────────

  it('should add a note with automatic timestamp', async () => {
    const task = await service.addTask({ title: 'Noted', priority: 'medium' });
    const note = await service.addNote(task.id, 'Important comment', 'author-1');

    expect(note).toBeTruthy();
    expect(note?.content).toBe('Important comment');
    expect(note?.authorId).toBe('author-1');
    expect(note?.createdAt).toBeTruthy();

    const updated = service.getTaskById(task.id);
    expect(updated?.notes).toHaveLength(1);
  });

  it('should return undefined when adding note to non-existent task', async () => {
    const result = await service.addNote('ghost', 'nope', 'author');
    expect(result).toBeUndefined();
  });

  // ── Reference URLs ───────────────────────────

  it('should add and remove reference URLs', async () => {
    const task = await service.addTask({ title: 'With refs', priority: 'low' });
    const ref = await service.addReferenceUrl(task.id, 'Jira Ticket', 'https://jira.example.com/123');

    expect(ref).toBeTruthy();
    expect(ref?.title).toBe('Jira Ticket');
    expect(service.getTaskById(task.id)?.referenceUrls).toHaveLength(1);

    const removed = await service.removeReferenceUrl(task.id, ref?.id ?? '');
    expect(removed).toBe(true);
    expect(service.getTaskById(task.id)?.referenceUrls).toHaveLength(0);
  });

  // ── Owners ───────────────────────────────────

  it('should add and remove owners', async () => {
    const task = await service.addTask({ title: 'Owned', priority: 'high' });
    const added = await service.addOwner(task.id, 'member-1');
    expect(added).toBe(true);
    expect(service.getTaskById(task.id)?.ownerIds).toEqual(['member-1']);

    // Adding duplicate should return false
    const duplicate = await service.addOwner(task.id, 'member-1');
    expect(duplicate).toBe(false);

    const removed = await service.removeOwner(task.id, 'member-1');
    expect(removed).toBe(true);
    expect(service.getTaskById(task.id)?.ownerIds).toEqual([]);
  });

  // ── Computed signals ─────────────────────────

  it('should compute tasksByStatus correctly', async () => {
    await service.addTask({ title: 'Todo 1', priority: 'high' });
    await service.addTask({ title: 'Todo 2', priority: 'medium' });
    const t3 = await service.addTask({ title: 'Doing', priority: 'low' });
    await service.updateStatus(t3.id, 'in-progress');

    const grouped = service.tasksByStatus();
    expect(grouped['todo']).toHaveLength(2);
    expect(grouped['in-progress']).toHaveLength(1);
    expect(grouped['done']).toHaveLength(0);
  });

  it('should compute statusCounts correctly', async () => {
    await service.addTask({ title: 'A', priority: 'high' });
    const counts = service.statusCounts();
    expect(counts['todo']).toBe(1);
    expect(counts['in-progress']).toBe(0);
  });

  it('should compute totalCount', async () => {
    expect(service.totalCount()).toBe(0);
    await service.addTask({ title: 'One', priority: 'high' });
    expect(service.totalCount()).toBe(1);
  });

  it('should compute completionPercentage', async () => {
    expect(service.completionPercentage()).toBe(0);
    const t1 = await service.addTask({ title: 'A', priority: 'high' });
    await service.addTask({ title: 'B', priority: 'low' });
    await service.updateStatus(t1.id, 'done');
    expect(service.completionPercentage()).toBe(50);
  });

  // ── Query helpers ────────────────────────────

  it('should search tasks by title', async () => {
    await service.addTask({ title: 'Fix login bug', priority: 'high' });
    await service.addTask({ title: 'Add new feature', priority: 'medium' });
    const results = service.searchTasks('login');
    expect(results).toHaveLength(1);
    expect(results[0].title).toBe('Fix login bug');
  });

  it('should return all tasks when search query is empty', async () => {
    await service.addTask({ title: 'A', priority: 'high' });
    await service.addTask({ title: 'B', priority: 'low' });
    expect(service.searchTasks('')).toHaveLength(2);
  });

  it('should get tasks by topic', async () => {
    await service.addTask({ title: 'With topic', priority: 'high', topicIds: ['bugs'] });
    await service.addTask({ title: 'No topic', priority: 'low' });
    const results = service.getTasksByTopic('bugs');
    expect(results).toHaveLength(1);
  });

  it('should get tasks by owner', async () => {
    await service.addTask({ title: 'Owned', priority: 'high', ownerIds: ['dev-1'] });
    await service.addTask({ title: 'Unowned', priority: 'low' });
    const results = service.getTasksByOwner('dev-1');
    expect(results).toHaveLength(1);
  });
});
