import { render, screen } from '@testing-library/angular';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { DashboardListPage, stalenessClass } from './dashboard-list';
import { TaskService } from '../../services/task.service';
import { TopicService } from '../../services/topic.service';
import { ToastService } from '../../services/toast.service';
import { Task } from '../../models';

const MOCK_TASKS: Task[] = [
  {
    id: 't1',
    title: 'Fix login bug',
    status: 'todo',
    topicIds: ['gestion-errores'],
      featureIds: [],
    ownerIds: ['jesus-c'],
    priority: 'high',
    notes: [],
    referenceUrls: [],
    createdAt: '2026-03-28T10:00:00Z',
    updatedAt: '2026-03-28T10:00:00Z',
  },
  {
    id: 't2',
    title: 'Implement dashboard',
    status: 'in-progress',
    topicIds: ['defectos-uat'],
      featureIds: [],
    ownerIds: ['jesus-g', 'rafael'],
    priority: 'medium',
    notes: [],
    referenceUrls: [],
    createdAt: '2026-03-27T08:00:00Z',
    updatedAt: '2026-03-28T12:00:00Z',
  },
  {
    id: 't3',
    title: 'Write unit tests',
    status: 'done',
    topicIds: [],
      featureIds: [],
    ownerIds: ['matias'],
    priority: 'low',
    notes: [],
    referenceUrls: [],
    createdAt: '2026-03-25T09:00:00Z',
    updatedAt: '2026-03-29T14:00:00Z',
  },
];

function createMockTaskService(tasks: Task[] = MOCK_TASKS) {
  const tasksSig = signal(tasks);
  return {
    tasks: tasksSig,
    loaded: signal(true),
    loadFromStorage: vi.fn(),
    totalCount: signal(tasks.length),
    statusCounts: signal({
      todo: tasks.filter((t) => t.status === 'todo').length,
      'in-progress': tasks.filter((t) => t.status === 'in-progress').length,
      'in-review': tasks.filter((t) => t.status === 'in-review').length,
      blocked: tasks.filter((t) => t.status === 'blocked').length,
      done: tasks.filter((t) => t.status === 'done').length,
    }),
    completionPercentage: signal(
      tasks.length > 0
        ? Math.round((tasks.filter((t) => t.status === 'done').length / tasks.length) * 100)
        : 0,
    ),
    tasksByStatus: signal({}),
    updateStatus: vi.fn().mockResolvedValue(undefined),
    getTaskById: vi.fn(),
    getTasksByTopic: vi.fn().mockReturnValue([]),
    getTasksByOwner: vi.fn().mockReturnValue([]),
    searchTasks: vi.fn().mockReturnValue(tasks),
  } as unknown as TaskService;
}

function createMockTopicService() {
  return {
    topics: signal([
      { id: 'gestion-errores', name: 'Gestión de errores', icon: 'bug_report' },
      { id: 'defectos-uat', name: 'Defectos UAT', icon: 'shield' },
    ]),
    loaded: signal(true),
    loadFromStorage: vi.fn(),
    getTopicById: vi.fn((id: string) => {
      const map: Record<string, any> = {
        'gestion-errores': { id: 'gestion-errores', name: 'Gestión de errores', icon: 'bug_report' },
        'defectos-uat': { id: 'defectos-uat', name: 'Defectos UAT', icon: 'shield' },
      };
      return map[id];
    }),
  } as unknown as TopicService;
}

async function setup(tasks?: Task[]) {
  const taskService = createMockTaskService(tasks);
  const topicService = createMockTopicService();
  const toastService = { success: vi.fn(), info: vi.fn() } as unknown as ToastService;

  const result = await render(DashboardListPage, {
    providers: [
      provideRouter([]),
      { provide: TaskService, useValue: taskService },
      { provide: TopicService, useValue: topicService },
      { provide: ToastService, useValue: toastService },
    ],
  });
  return { result, taskService, topicService, toastService };
}

describe('DashboardListPage', () => {
  it('should render the page title', async () => {
    await setup();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('should render the project overview label', async () => {
    await setup();
    expect(screen.getByText('Project Overview')).toBeInTheDocument();
  });

  it('should render task titles', async () => {
    await setup();
    expect(screen.getByText('Fix login bug')).toBeInTheDocument();
    expect(screen.getByText('Implement dashboard')).toBeInTheDocument();
    expect(screen.getByText('Write unit tests')).toBeInTheDocument();
  });

  it('should render status section headers', async () => {
    await setup();
    expect(screen.getAllByText('To Do').length).toBeGreaterThan(0);
    expect(screen.getAllByText('In Progress').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Done').length).toBeGreaterThan(0);
  });

  it('should render KPI cards when tasks exist', async () => {
    await setup();
    expect(screen.getByText('Total Tasks')).toBeInTheDocument();
    expect(screen.getByText('Tareas activas')).toBeInTheDocument();
    expect(screen.getByText('Completadas')).toBeInTheDocument();
    expect(screen.getByText('Tareas/persona')).toBeInTheDocument();
  });

  it('should render the view toggle with List active', async () => {
    await setup();
    expect(screen.getByText('List')).toBeInTheDocument();
    expect(screen.getByText('Board')).toBeInTheDocument();
  });

  it('should render filter controls', async () => {
    await setup();
    expect(screen.getAllByText('Todos').length).toBeGreaterThan(0);
  });

  it('should show empty state when no tasks match', async () => {
    await setup([]);
    expect(screen.getByText(/No hay tareas/i)).toBeInTheDocument();
  });

  it('should apply done style (line-through) to completed tasks', async () => {
    await setup();
    const doneLink = screen.getByText('Write unit tests');
    expect(doneLink.classList.contains('line-through')).toBe(true);
  });

  it('should render topic filter pills', async () => {
    await setup();
    expect(screen.getAllByText('Gestión de errores').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Defectos UAT').length).toBeGreaterThan(0);
  });

  it('should render workload bars section when tasks exist', async () => {
    await setup();
    expect(screen.getByText('Carga por persona')).toBeInTheDocument();
  });
});

function makeStaleTask(daysAgo: number, status: string = 'todo'): Task {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return {
    id: 'stale-1',
    title: 'Stale task',
    status: status as Task['status'],
    priority: 'medium',
    topicIds: [],
      featureIds: [],
    ownerIds: [],
    notes: [],
    referenceUrls: [],
    createdAt: d.toISOString(),
    updatedAt: d.toISOString(),
  };
}

describe('stalenessClass', () => {
  it('should return empty string for recent tasks', () => {
    expect(stalenessClass(makeStaleTask(1))).toBe('');
  });

  it('should return warning class for 3-6 day old tasks', () => {
    expect(stalenessClass(makeStaleTask(4))).toBe('staleness-warning');
  });

  it('should return alert class for 7+ day old tasks', () => {
    expect(stalenessClass(makeStaleTask(10))).toBe('staleness-alert');
  });

  it('should return empty string for done tasks regardless of age', () => {
    expect(stalenessClass(makeStaleTask(10, 'done'))).toBe('');
  });
});
