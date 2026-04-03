import { render, screen } from '@testing-library/angular';
import { signal } from '@angular/core';
import { WorkloadBarsComponent } from './workload-bars';
import { TaskService } from '../../services/task.service';
import { Task } from '../../models';

const MOCK_TASKS: Task[] = [
  {
    id: 't1',
    title: 'Task 1',
    status: 'todo',
    priority: 'high',
    topicIds: [],
      featureIds: [],
    ownerIds: ['jesus-c', 'rafael'],
    notes: [],
    referenceUrls: [],
    createdAt: '2026-03-28T10:00:00Z',
    updatedAt: '2026-03-28T10:00:00Z',
  },
  {
    id: 't2',
    title: 'Task 2',
    status: 'in-progress',
    priority: 'medium',
    topicIds: [],
      featureIds: [],
    ownerIds: ['jesus-c'],
    notes: [],
    referenceUrls: [],
    createdAt: '2026-03-27T10:00:00Z',
    updatedAt: '2026-03-28T10:00:00Z',
  },
  {
    id: 't3',
    title: 'Task 3',
    status: 'done',
    priority: 'low',
    topicIds: [],
      featureIds: [],
    ownerIds: ['matias'],
    notes: [],
    referenceUrls: [],
    createdAt: '2026-03-26T10:00:00Z',
    updatedAt: '2026-03-28T10:00:00Z',
  },
];

function createMockTaskService(tasks: Task[] = MOCK_TASKS) {
  return {
    tasks: signal(tasks),
  } as unknown as TaskService;
}

async function setup(tasks?: Task[]) {
  const taskService = createMockTaskService(tasks);
  return render(WorkloadBarsComponent, {
    providers: [
      { provide: TaskService, useValue: taskService },
    ],
  });
}

describe('WorkloadBarsComponent', () => {
  it('should render the section title', async () => {
    await setup();
    expect(screen.getByText('Carga por persona')).toBeInTheDocument();
  });

  it('should render all team member names', async () => {
    await setup();
    expect(screen.getByText('JesúsC')).toBeInTheDocument();
    expect(screen.getByText('Rafael')).toBeInTheDocument();
    expect(screen.getByText('Matías')).toBeInTheDocument();
  });

  it('should render status legend labels', async () => {
    await setup();
    expect(screen.getByText('To Do')).toBeInTheDocument();
    expect(screen.getByText('In Progress')).toBeInTheDocument();
    expect(screen.getByText('Done')).toBeInTheDocument();
  });

  it('should show task counts', async () => {
    await setup();
    // JesúsC has 2 tasks, Rafael 1, Matías 1
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('should show zero for members without tasks', async () => {
    await setup();
    // Xavier, SebasH, etc. should have 0
    const zeros = screen.getAllByText('0');
    expect(zeros.length).toBeGreaterThan(0);
  });

  it('should handle empty task list', async () => {
    await setup([]);
    expect(screen.getByText('Carga por persona')).toBeInTheDocument();
    // All members should have 0
    const zeros = screen.getAllByText('0');
    expect(zeros.length).toBe(11); // 11 team members
  });
});
