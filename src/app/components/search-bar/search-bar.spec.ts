import { render, screen, fireEvent } from '@testing-library/angular';
import { SearchBarComponent } from './search-bar';
import { vi } from 'vitest';

describe('SearchBarComponent', () => {
  it('should render an input with default placeholder', async () => {
    await render(SearchBarComponent);
    expect(screen.getByPlaceholderText('Buscar…')).toBeInTheDocument();
  });

  it('should render custom placeholder', async () => {
    await render(SearchBarComponent, { inputs: { placeholder: 'Buscar tareas...' } });
    expect(screen.getByPlaceholderText('Buscar tareas...')).toBeInTheDocument();
  });

  it('should show clear button when input has value', async () => {
    await render(SearchBarComponent);
    const input = screen.getByRole('searchbox');
    fireEvent.input(input, { target: { value: 'hola' } });
    // clear button appears
    expect(screen.getByLabelText('Limpiar búsqueda')).toBeInTheDocument();
  });

  it('should hide the clear button after clearing', async () => {
    await render(SearchBarComponent);
    const input = screen.getByRole('searchbox') as HTMLInputElement;
    fireEvent.input(input, { target: { value: 'test' } });
    expect(screen.getByLabelText('Limpiar búsqueda')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Limpiar búsqueda'));
    // After clear, the button should be gone (value is empty)
    expect(screen.queryByLabelText('Limpiar búsqueda')).not.toBeInTheDocument();
  });

  it('should emit queryChange after debounce', async () => {
    vi.useFakeTimers();
    const spy = vi.fn();
    await render(SearchBarComponent, { on: { queryChange: spy } });
    const input = screen.getByRole('searchbox');
    fireEvent.input(input, { target: { value: 'bug' } });
    expect(spy).not.toHaveBeenCalled(); // not yet (debounce)
    vi.advanceTimersByTime(300);
    expect(spy).toHaveBeenCalledWith('bug');
    vi.useRealTimers();
  });

  it('should focus input via focusInput()', async () => {
    const { fixture } = await render(SearchBarComponent);
    const component = fixture.componentInstance;
    component.focusInput();
    const input = screen.getByRole('searchbox');
    expect(document.activeElement).toBe(input);
  });
});
