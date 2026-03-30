import { render, screen, fireEvent } from '@testing-library/angular';
import { EmptyStateComponent } from './empty-state';
import { provideRouter } from '@angular/router';

describe('EmptyStateComponent', () => {
  it('should render default icon and message', async () => {
    await render(EmptyStateComponent, {
      providers: [provideRouter([])],
    });
    expect(screen.getByText('inbox')).toBeInTheDocument();
    expect(screen.getByText('No hay datos disponibles.')).toBeInTheDocument();
  });

  it('should render custom message', async () => {
    await render(EmptyStateComponent, {
      inputs: { message: 'Sin tareas aún' },
      providers: [provideRouter([])],
    });
    expect(screen.getByText('Sin tareas aún')).toBeInTheDocument();
  });

  it('should render a link CTA when ctaLink is provided', async () => {
    await render(EmptyStateComponent, {
      inputs: { ctaLabel: 'Crear tarea', ctaLink: '/tasks/new' },
      providers: [provideRouter([])],
    });
    expect(screen.getByRole('link', { name: /Crear tarea/i })).toBeInTheDocument();
  });

  it('should render a button CTA and emit ctaClick when ctaLink is empty', async () => {
    const spy = vi.fn();
    await render(EmptyStateComponent, {
      inputs: { ctaLabel: 'Agregar tópico', ctaLink: '' },
      on: { ctaClick: spy },
      providers: [provideRouter([])],
    });
    fireEvent.click(screen.getByRole('button', { name: /Agregar tópico/i }));
    expect(spy).toHaveBeenCalled();
  });

  it('should not render any CTA when ctaLabel is empty', async () => {
    await render(EmptyStateComponent, {
      providers: [provideRouter([])],
    });
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
