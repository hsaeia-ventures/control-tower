import { render, screen } from '@testing-library/angular';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { DashboardBoardPage } from './dashboard-board';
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
    ownerIds: ['jesus-c'],
    priority: 'high',
    notes: [],
    referenceUrls: [],
    createdAt: '2026-03-28T10:00:00Z',
    updatedAt: '2026-03-28T10:00:00Z',
  },
  {
    id: 't2',
    title: 'Review PR',
    status: 'in-review',
    topicIds: [],
    ownerIds: [],
    priority: 'medium',
    notes: [],
    referenceUrls: [],
    createdAt: '2026-03-27T08:00:00Z',
    updatedAt: '2026-03-28T12:00:00Z',
  },
];

function createMockTaskService(tasks: Task[] = MOCK_TASKS) {
  return {
    tasks: signal(tasks),
    loaded: signal(true),
    loadFromStorage: vi.fn(),
    totalCount: signal(tasks.length),
    updateStatus: vi.fn().mockResolvedValue(undefined),
    getTaskById: vi.fn(),
  } as unknown as TaskService;
}

function createMockTopicService() {
  return {
    topics: signal([
      { id: 'gestion-errores', name: 'Gestión de errores', icon: 'bug_report' },
    ]),
    loaded: signal(true),
    loadFromStorage: vi.fn(),
    getTopicById: vi.fn((id: string) =>
      id === 'gestion-errores'
        ? { id: 'gestion-errores', name: 'Gestión de errores', icon: 'bug_report' }
        : undefined,
    ),
  } as unknown as TopicService;
}

async function setup(tasks?: Task[]) {
  const taskService = createMockTaskService(tasks);
  const topicService = createMockTopicService();
  const toastService = { success: vi.fn() } as unknown as ToastService;

  const result = await render(DashboardBoardPage, {
    providers: [
      provideRouter([]),
      { provide: TaskService, useValue: taskService },
      { provide: TopicService, useValue: topicService },
      { provide: ToastService, useValue: toastService },
    ],
  });
  return { result, taskService, topicService, toastService };
}

describe('DashboardBoardPage', () => {
  it('should render the page title', async () => {
    await setup();
    expect(screen.getByRole('heading', { name: 'Board' })).toBeInTheDocument();
  });

  it('should render the workspace label', async () => {
    await setup();
    expect(screen.getByText('Workspace')).toBeInTheDocument();
  });

  it('should render all 5 kanban columns', async () => {
    await setup();
    expect(screen.getByText('To Do')).toBeInTheDocument();
    expect(screen.getByText('In Progress')).toBeInTheDocument();
    expect(screen.getByText('In Review')).toBeInTheDocument();
    expect(screen.getByText('Blocked')).toBeInTheDocument();
    expect(screen.getByText('Done')).toBeInTheDocument();
  });

  it('should render task cards in the correct columns', async () => {
    await setup();
    expect(screen.getByText('Fix login bug')).toBeInTheDocument();
    expect(screen.getByText('Review PR')).toBeInTheDocument();
  });

  it('should render the view toggle with Board active', async () => {
    await setup();
    expect(screen.getByText('List')).toBeInTheDocument();
    expect(screen.getAllByText('Board').length).toBeGreaterThanOrEqual(2);
  });

  it('should render search bar', async () => {
    await setup();
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
  });

  it('should show empty state when no tasks', async () => {
    await setup([]);
    expect(screen.getByText(/No hay tareas/i)).toBeInTheDocument();
  });

  it('should show drag placeholder in empty columns', async () => {
    await setup();
    // Columns without tasks should have the placeholder
    const placeholders = screen.getAllByText('Arrastra tareas aquí');
    expect(placeholders.length).toBeGreaterThan(0);
  });
});
