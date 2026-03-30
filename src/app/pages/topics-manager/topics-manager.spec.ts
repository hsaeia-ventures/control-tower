import { render, screen, fireEvent } from '@testing-library/angular';
import { provideRouter } from '@angular/router';
import { signal, computed } from '@angular/core';
import { TopicsManagerPage } from './topics-manager';
import { TaskService } from '../../services/task.service';
import { TopicService } from '../../services/topic.service';
import { ToastService } from '../../services/toast.service';
import { Topic } from '../../models';

const MOCK_TOPICS: Topic[] = [
  { id: 'gestion-errores', name: 'Gestión de errores', description: 'Error tracking', icon: 'bug_report', color: '#ef4444' },
  { id: 'defectos-uat', name: 'Defectos UAT', description: 'UAT defects', icon: 'shield', color: '#3b82f6' },
];

function createMockTopicService(topics: Topic[] = MOCK_TOPICS) {
  const topicsSig = signal(topics);
  return {
    topics: topicsSig,
    loaded: signal(true),
    loadFromStorage: vi.fn(),
    totalCount: signal(topics.length),
    topicsWithTaskCount: computed(() => topics.map((t) => ({ ...t, taskCount: 2 }))),
    addTopic: vi.fn().mockResolvedValue(undefined),
    deleteTopic: vi.fn().mockResolvedValue(true),
    getTopicById: vi.fn((id: string) => topics.find((t) => t.id === id)),
  } as unknown as TopicService;
}

function createMockTaskService() {
  return {
    tasks: signal([]),
    loaded: signal(true),
    loadFromStorage: vi.fn(),
    getTasksByTopic: vi.fn().mockReturnValue([]),
  } as unknown as TaskService;
}

async function setup(topics?: Topic[]) {
  const topicService = createMockTopicService(topics);
  const taskService = createMockTaskService();
  const toastService = { success: vi.fn(), info: vi.fn() } as unknown as ToastService;

  const result = await render(TopicsManagerPage, {
    providers: [
      provideRouter([]),
      { provide: TopicService, useValue: topicService },
      { provide: TaskService, useValue: taskService },
      { provide: ToastService, useValue: toastService },
    ],
  });
  return { result, topicService, taskService, toastService };
}

describe('TopicsManagerPage', () => {
  it('should render the page title', async () => {
    await setup();
    expect(screen.getByText('Topics Manager')).toBeInTheDocument();
  });

  it('should render the subtitle', async () => {
    await setup();
    expect(screen.getByText('Organize tasks into focused streams.')).toBeInTheDocument();
  });

  it('should render existing topic cards', async () => {
    await setup();
    expect(screen.getAllByText('Gestión de errores').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Defectos UAT').length).toBeGreaterThan(0);
  });

  it('should render topic descriptions', async () => {
    await setup();
    expect(screen.getByText('Error tracking')).toBeInTheDocument();
    expect(screen.getByText('UAT defects')).toBeInTheDocument();
  });

  it('should render the "Nuevo Tópico" card', async () => {
    await setup();
    expect(screen.getByText('Nuevo Tópico')).toBeInTheDocument();
  });

  it('should show creation form when Nuevo Tópico is clicked', async () => {
    await setup();
    fireEvent.click(screen.getByText('Nuevo Tópico'));
    expect(screen.getByPlaceholderText('Nombre del tópico')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Descripción (opcional)')).toBeInTheDocument();
  });

  it('should render search bar', async () => {
    await setup();
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
  });

  it('should render the Topic Intelligence section', async () => {
    await setup();
    expect(screen.getByText('Topic Intelligence')).toBeInTheDocument();
    expect(screen.getByText('Más activo')).toBeInTheDocument();
    expect(screen.getByText('Promedio completado')).toBeInTheDocument();
    expect(screen.getByText('Top performer')).toBeInTheDocument();
  });

  it('should render active and done task counters per topic', async () => {
    await setup();
    const activeLabels = screen.getAllByText(/activas/);
    const doneLabels = screen.getAllByText(/resueltas/);
    expect(activeLabels.length).toBe(MOCK_TOPICS.length);
    expect(doneLabels.length).toBe(MOCK_TOPICS.length);
  });

  it('should render Explorar button on topic cards', async () => {
    await setup();
    const exploreButtons = screen.getAllByText('Explorar');
    expect(exploreButtons.length).toBe(MOCK_TOPICS.length);
  });

  it('should cancel topic creation on Cancelar click', async () => {
    await setup();
    fireEvent.click(screen.getByText('Nuevo Tópico'));
    expect(screen.getByPlaceholderText('Nombre del tópico')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Cancelar'));
    expect(screen.queryByPlaceholderText('Nombre del tópico')).not.toBeInTheDocument();
  });
});
