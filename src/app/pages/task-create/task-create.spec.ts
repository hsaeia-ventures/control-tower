import { render, screen, fireEvent } from '@testing-library/angular';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { TaskCreatePage } from './task-create';
import { TaskService } from '../../services/task.service';
import { TopicService } from '../../services/topic.service';
import { ToastService } from '../../services/toast.service';

function createMockTopicService() {
  return {
    topics: signal([
      { id: 'gestion-errores', name: 'Gestión de errores', icon: 'bug_report' },
      { id: 'defectos-uat', name: 'Defectos UAT', icon: 'shield' },
    ]),
    loaded: signal(true),
    loadFromStorage: vi.fn(),
    addTopic: vi.fn().mockResolvedValue(undefined),
  } as unknown as TopicService;
}

function createMockTaskService() {
  return {
    loaded: signal(true),
    loadFromStorage: vi.fn(),
    addTask: vi.fn().mockResolvedValue({ id: 'new-id', title: 'Test' }),
  } as unknown as TaskService;
}

async function setup() {
  const taskService = createMockTaskService();
  const topicService = createMockTopicService();
  const toastService = { success: vi.fn() } as unknown as ToastService;

  const result = await render(TaskCreatePage, {
    providers: [
      provideRouter([]),
      { provide: TaskService, useValue: taskService },
      { provide: TopicService, useValue: topicService },
      { provide: ToastService, useValue: toastService },
    ],
  });
  return { result, taskService, topicService, toastService };
}

describe('TaskCreatePage', () => {
  it('should render the page title', async () => {
    await setup();
    expect(screen.getByText('New Task')).toBeInTheDocument();
  });

  it('should render the subtitle', async () => {
    await setup();
    expect(screen.getByText('Focus on essential outcomes.')).toBeInTheDocument();
  });

  it('should render the title input field', async () => {
    await setup();
    expect(screen.getByPlaceholderText('Task title...')).toBeInTheDocument();
  });

  it('should render topic selector pills', async () => {
    await setup();
    expect(screen.getByText('Gestión de errores')).toBeInTheDocument();
    expect(screen.getByText('Defectos UAT')).toBeInTheDocument();
  });

  it('should render "Nuevo" button to add topics inline', async () => {
    await setup();
    expect(screen.getByText('Nuevo')).toBeInTheDocument();
  });

  it('should render team assignment sections by role', async () => {
    await setup();
    expect(screen.getByText('TL')).toBeInTheDocument();
    expect(screen.getByText('Dev')).toBeInTheDocument();
    expect(screen.getByText('QA')).toBeInTheDocument();
  });

  it('should render team members', async () => {
    await setup();
    expect(screen.getByText('JesúsC')).toBeInTheDocument();
    expect(screen.getByText('Rafael')).toBeInTheDocument();
    expect(screen.getByText('Matías')).toBeInTheDocument();
  });

  it('should render priority selector pills', async () => {
    await setup();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('Medium')).toBeInTheDocument();
    expect(screen.getByText('Low')).toBeInTheDocument();
  });

  it('should render Discard and submit buttons', async () => {
    await setup();
    expect(screen.getByText('Descartar')).toBeInTheDocument();
    expect(screen.getByText('Inicializar Task')).toBeInTheDocument();
  });

  it('should disable submit when title is empty', async () => {
    await setup();
    const submitBtn = screen.getByText('Inicializar Task').closest('button');
    expect(submitBtn?.hasAttribute('disabled')).toBe(true);
  });

  it('should enable submit when title is typed', async () => {
    await setup();
    const input = screen.getByPlaceholderText('Task title...');
    fireEvent.input(input, { target: { value: 'New task title' } });
    const submitBtn = screen.getByText('Inicializar Task').closest('button');
    expect(submitBtn?.hasAttribute('disabled')).toBe(false);
  });

  it('should show inline topic form when Nuevo is clicked', async () => {
    await setup();
    fireEvent.click(screen.getByText('Nuevo'));
    expect(screen.getByPlaceholderText('Nombre del tópico')).toBeInTheDocument();
  });

  it('should render date input', async () => {
    await setup();
    expect(screen.getByText('Fecha límite (opcional)')).toBeInTheDocument();
  });
});
