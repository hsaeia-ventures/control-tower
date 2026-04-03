import { render, screen } from '@testing-library/angular';
import { provideRouter, ActivatedRoute } from '@angular/router';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { TaskDetailPage } from './task-detail';
import { TaskService } from '../../services/task.service';
import { TopicService } from '../../services/topic.service';
import { ToastService } from '../../services/toast.service';
import { Task } from '../../models';

const MOCK_TASK: Task = {
  id: 'abc-123',
  title: 'Fix critical login bug',
  status: 'in-progress',
  topicIds: ['gestion-errores'],
      featureIds: [],
  ownerIds: ['jesus-c', 'rafael'],
  priority: 'high',
  notes: [
    { id: 'n1', content: 'Initial investigation done', authorId: 'jesus-c', createdAt: '2026-03-28T10:00:00Z' },
    { id: 'n2', content: '⚡ Estado: todo → in-progress', authorId: 'system', createdAt: '2026-03-28T11:00:00Z' },
  ],
  referenceUrls: [
    { id: 'u1', title: 'Jira ticket', url: 'https://jira.example.com/TCT-1' },
  ],
  dueDate: '2026-04-05T00:00:00Z',
  createdAt: '2026-03-25T09:00:00Z',
  updatedAt: '2026-03-28T12:00:00Z',
};

function createMockTaskService(task?: Task) {
  return {
    tasks: signal(task ? [task] : []),
    loaded: signal(true),
    loadFromStorage: vi.fn(),
    getTaskById: vi.fn((id: string) => (task?.id === id ? task : undefined)),
    updateStatus: vi.fn().mockResolvedValue(undefined),
    addNote: vi.fn().mockResolvedValue(undefined),
    addReferenceUrl: vi.fn().mockResolvedValue(undefined),
    removeReferenceUrl: vi.fn().mockResolvedValue(true),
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

function createMockActivatedRoute(taskId = 'abc-123') {
  return {
    paramMap: of(new Map([['id', taskId]])),
    snapshot: { paramMap: new Map([['id', taskId]]) },
  };
}

async function setup(task?: Task) {
  const taskService = createMockTaskService(task);
  const topicService = createMockTopicService();
  const toastService = { success: vi.fn() } as unknown as ToastService;
  const activatedRoute = createMockActivatedRoute(task?.id ?? 'not-found');

  const result = await render(TaskDetailPage, {
    providers: [
      provideRouter([]),
      { provide: TaskService, useValue: taskService },
      { provide: TopicService, useValue: topicService },
      { provide: ToastService, useValue: toastService },
      { provide: ActivatedRoute, useValue: activatedRoute },
    ],
  });
  return { result, taskService, topicService, toastService };
}

function setupWithTask() {
  return setup(MOCK_TASK);
}

function setupWithoutTask() {
  return setup();
}

describe('TaskDetailPage', () => {
  it('should render the task title', async () => {
    await setupWithTask();
    expect(screen.getByText('Fix critical login bug')).toBeInTheDocument();
  });

  it('should render the task ID', async () => {
    await setupWithTask();
    expect(screen.getByText('#abc-123')).toBeInTheDocument();
  });

  it('should render assigned team members', async () => {
    await setupWithTask();
    expect(screen.getAllByText('JesúsC').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Rafael').length).toBeGreaterThan(0);
  });

  it('should render the notes timeline', async () => {
    await setupWithTask();
    expect(screen.getByText('Initial investigation done')).toBeInTheDocument();
    expect(screen.getByText(/Estado: todo → in-progress/)).toBeInTheDocument();
  });

  it('should render the note entry form', async () => {
    await setupWithTask();
    expect(screen.getByRole('textbox', { name: /nota/ })).toBeInTheDocument();
  });

  it('should render quick status buttons', async () => {
    await setupWithTask();
    expect(screen.getByText('Cambiar estado')).toBeInTheDocument();
    expect(screen.getAllByText('To Do').length).toBeGreaterThan(0);
    expect(screen.getAllByText('In Progress').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Blocked').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Done').length).toBeGreaterThan(0);
  });

  it('should render reference URLs section', async () => {
    await setupWithTask();
    expect(screen.getByText('Jira ticket')).toBeInTheDocument();
  });

  it('should render mini metrics section', async () => {
    await setupWithTask();
    expect(screen.getByText('Métricas')).toBeInTheDocument();
    expect(screen.getByText('Días desde creación')).toBeInTheDocument();
    expect(screen.getByText('Total notas')).toBeInTheDocument();
  });

  it('should render Complete Task button when not done', async () => {
    await setupWithTask();
    expect(screen.getByText('Complete Task')).toBeInTheDocument();
  });

  it('should not render Complete Task button when status is done', async () => {
    const doneTask: Task = { ...MOCK_TASK, status: 'done' };
    await setup(doneTask);
    expect(screen.queryByText('Complete Task')).not.toBeInTheDocument();
  });

  it('should show empty state when task not found', async () => {
    await setupWithoutTask();
    expect(screen.getByText(/No se encontró/)).toBeInTheDocument();
  });

  it('should render topic tags', async () => {
    await setupWithTask();
    expect(screen.getByText('Gestión de errores')).toBeInTheDocument();
  });
});
