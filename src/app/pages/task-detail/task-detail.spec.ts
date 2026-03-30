import { render, screen } from '@testing-library/angular';
import { provideRouter } from '@angular/router';
import { TaskDetailPage } from './task-detail';

describe('TaskDetailPage', () => {
  it('should render the page heading', async () => {
    await render(TaskDetailPage, {
      providers: [provideRouter([])],
    });
    expect(screen.getByText('Task Detail')).toBeInTheDocument();
  });
});
