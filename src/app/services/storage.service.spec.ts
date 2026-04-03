import { TestBed } from '@angular/core/testing';
import { StorageService } from './storage.service';
import { Task } from '../models/task.model';
import { Topic } from '../models/topic.model';

function makeTask(overrides: Partial<Task> = {}): Task {
  const now = new Date().toISOString();
  return {
    id: overrides.id ?? 'test-1',
    title: overrides.title ?? 'Test task',
    status: overrides.status ?? 'todo',
    priority: overrides.priority ?? 'medium',
    topicIds: overrides.topicIds ?? [],
      featureIds: [],
    ownerIds: overrides.ownerIds ?? [],
    notes: overrides.notes ?? [],
    referenceUrls: overrides.referenceUrls ?? [],
    createdAt: overrides.createdAt ?? now,
    updatedAt: overrides.updatedAt ?? now,
  };
}

function makeTopic(overrides: Partial<Topic> = {}): Topic {
  return {
    id: overrides.id ?? 'topic-1',
    name: overrides.name ?? 'Test topic',
    description: overrides.description,
    icon: overrides.icon,
    color: overrides.color,
  };
}

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(async () => {
    service = TestBed.inject(StorageService);
    await service.destroyDatabase();
  });

  afterEach(async () => {
    await service.destroyDatabase();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ── Tasks store ──────────────────────────────

  it('should put and retrieve a task', async () => {
    const task = makeTask({ id: 'put-1' });
    await service.put('tasks', task);
    const result = await service.getById('tasks', 'put-1');
    expect(result).toEqual(task);
  });

  it('should return all tasks', async () => {
    await service.put('tasks', makeTask({ id: 't1' }));
    await service.put('tasks', makeTask({ id: 't2' }));
    const all = await service.getAll('tasks');
    expect(all).toHaveLength(2);
  });

  it('should return undefined for a non-existent task', async () => {
    const result = await service.getById('tasks', 'nope');
    expect(result).toBeUndefined();
  });

  it('should delete a task', async () => {
    await service.put('tasks', makeTask({ id: 'del-1' }));
    await service.delete('tasks', 'del-1');
    const result = await service.getById('tasks', 'del-1');
    expect(result).toBeUndefined();
  });

  it('should clear all tasks', async () => {
    await service.put('tasks', makeTask({ id: 'c1' }));
    await service.put('tasks', makeTask({ id: 'c2' }));
    await service.clear('tasks');
    const all = await service.getAll('tasks');
    expect(all).toHaveLength(0);
  });

  it('should upsert (update existing task)', async () => {
    await service.put('tasks', makeTask({ id: 'u1', title: 'Original' }));
    await service.put('tasks', makeTask({ id: 'u1', title: 'Updated' }));
    const result = await service.getById('tasks', 'u1');
    expect(result?.title).toBe('Updated');
  });

  it('should putMany tasks in bulk', async () => {
    const tasks = [makeTask({ id: 'b1' }), makeTask({ id: 'b2' }), makeTask({ id: 'b3' })];
    await service.putMany('tasks', tasks);
    const all = await service.getAll('tasks');
    expect(all).toHaveLength(3);
  });

  // ── Topics store ─────────────────────────────

  it('should put and retrieve a topic', async () => {
    const topic = makeTopic({ id: 'tp-1', name: 'Bugs' });
    await service.put('topics', topic);
    const result = await service.getById('topics', 'tp-1');
    expect(result).toEqual(topic);
  });

  it('should return all topics', async () => {
    await service.put('topics', makeTopic({ id: 'tp1' }));
    await service.put('topics', makeTopic({ id: 'tp2' }));
    const all = await service.getAll('topics');
    expect(all).toHaveLength(2);
  });

  it('should delete a topic', async () => {
    await service.put('topics', makeTopic({ id: 'tp-del' }));
    await service.delete('topics', 'tp-del');
    const result = await service.getById('topics', 'tp-del');
    expect(result).toBeUndefined();
  });

  // ── Database lifecycle ───────────────────────

  it('should destroy and re-create the database', async () => {
    await service.put('tasks', makeTask({ id: 'pre-destroy' }));
    await service.destroyDatabase();
    // After destroy, re-creating should work
    const all = await service.getAll('tasks');
    expect(all).toHaveLength(0);
  });
});
