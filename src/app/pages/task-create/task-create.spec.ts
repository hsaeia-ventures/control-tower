import { render, screen } from '@testing-library/angular';
import { TaskCreatePage } from './task-create';

describe('TaskCreatePage', () => {
  it('should render the page title', async () => {
    await render(TaskCreatePage);
    expect(screen.getByText('New Task')).toBeInTheDocument();
  });

  it('should render the subtitle', async () => {
    await render(TaskCreatePage);
    expect(screen.getByText('Focus on essential outcomes.')).toBeInTheDocument();
  });
});
