import { render, screen } from '@testing-library/angular';
import { QuickAddFabComponent } from './quick-add-fab';
import { provideRouter } from '@angular/router';

describe('QuickAddFabComponent', () => {
  it('should render a link to /tasks/new', async () => {
    await render(QuickAddFabComponent, {
      providers: [provideRouter([])],
    });
    const link = screen.getByRole('link', { name: /Nueva tarea/i });
    expect(link).toBeInTheDocument();
    expect(link.getAttribute('href')).toBe('/tasks/new');
  });
});
