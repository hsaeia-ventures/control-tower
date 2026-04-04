import { TestBed } from '@angular/core/testing';
import { DataService, DataExport } from './data.service';
import { TaskService } from './task.service';
import { TopicService } from './topic.service';
import { StorageService } from './storage.service';
import { ToastService } from './toast.service';
import { SupabaseService } from './supabase.service';
import { Task } from '../models/task.model';
import { Topic } from '../models/topic.model';
import { vi } from 'vitest';

describe('DataService', () => {
  let service: DataService;
  let taskService: TaskService;
  let topicService: TopicService;
  let storage: StorageService;
  let toastService: ToastService;

  const MOCK_TASKS: Task[] = [
    {
      id: 't1',
      title: 'Test task',
      status: 'todo',
      priority: 'high',
      topicIds: [],
      featureIds: [],
      ownerIds: [],
      notes: [],
      referenceUrls: [],
      createdAt: '2026-03-25T09:00:00Z',
      updatedAt: '2026-03-25T09:00:00Z',
    },
  ];

  const MOCK_TOPICS: Topic[] = [
    { id: 'tp1', name: 'Test Topic' },
  ];

  beforeEach(async () => {
    const supabaseSpy = {
      getTasks: vi.fn().mockResolvedValue([]),
      upsertTask: vi.fn().mockResolvedValue({}),
      deleteTask: vi.fn().mockResolvedValue(undefined)
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: SupabaseService, useValue: supabaseSpy }
      ]
    });

    storage = TestBed.inject(StorageService);
    taskService = TestBed.inject(TaskService);
    topicService = TestBed.inject(TopicService);
    toastService = TestBed.inject(ToastService);
    service = TestBed.inject(DataService);

    await storage.destroyDatabase();
    taskService.tasks.set([]);
    topicService.topics.set([]);
    toastService.toasts.set([]);
  });

  afterEach(async () => {
    await storage.destroyDatabase();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('buildExport', () => {
    it('should return a DataExport with current tasks and topics', () => {
      taskService.tasks.set(MOCK_TASKS);
      topicService.topics.set(MOCK_TOPICS);

      const result = service.buildExport();
      expect(result.version).toBe(1);
      expect(result.exportedAt).toBeTruthy();
      expect(result.tasks).toHaveLength(1);
      expect(result.tasks[0].title).toBe('Test task');
      expect(result.topics).toHaveLength(1);
      expect(result.topics[0].name).toBe('Test Topic');
    });

    it('should return empty arrays when no data exists', () => {
      const result = service.buildExport();
      expect(result.tasks).toHaveLength(0);
      expect(result.topics).toHaveLength(0);
    });
  });

  describe('importJson', () => {
    it('should import valid JSON data', async () => {
      const exportData: DataExport = {
        version: 1,
        exportedAt: '2026-03-30T00:00:00Z',
        tasks: MOCK_TASKS,
        topics: MOCK_TOPICS,
      };
      const json = JSON.stringify(exportData);

      const result = await service.importJson(json);
      expect(result).toBe(true);
      expect(taskService.tasks()).toHaveLength(1);
      expect(topicService.topics()).toHaveLength(1);
    });

    it('should reject invalid JSON', async () => {
      const result = await service.importJson('not json');
      expect(result).toBe(false);
    });

    it('should reject JSON without required fields', async () => {
      const result = await service.importJson('{"foo": "bar"}');
      expect(result).toBe(false);
    });

    it('should replace existing data on import', async () => {
      taskService.tasks.set(MOCK_TASKS);

      const newTasks: Task[] = [
        { ...MOCK_TASKS[0], id: 't2', title: 'Replaced task' },
      ];
      const exportData: DataExport = {
        version: 1,
        exportedAt: '2026-03-30T00:00:00Z',
        tasks: newTasks,
        topics: [],
      };

      await service.importJson(JSON.stringify(exportData));
      expect(taskService.tasks()).toHaveLength(1);
      expect(taskService.tasks()[0].title).toBe('Replaced task');
    });
  });
});
