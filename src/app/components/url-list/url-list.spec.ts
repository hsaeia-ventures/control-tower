import { render, screen, fireEvent } from '@testing-library/angular';
import { UrlListComponent } from './url-list';
import { ReferenceUrl } from '../../models/task.model';

const URLS: ReferenceUrl[] = [
  { id: 'u1', title: 'Jira Ticket', url: 'https://jira.example.com/123' },
  { id: 'u2', title: 'Docs', url: 'https://docs.example.com' },
];

describe('UrlListComponent', () => {
  it('should render existing URLs', async () => {
    await render(UrlListComponent, { inputs: { urls: URLS } });
    expect(screen.getByText('Jira Ticket')).toBeInTheDocument();
    expect(screen.getByText('Docs')).toBeInTheDocument();
  });

  it('should render the add URL button', async () => {
    await render(UrlListComponent, { inputs: { urls: [] } });
    expect(screen.getByText(/Agregar URL/i)).toBeInTheDocument();
  });

  it('should show the add form when clicking Agregar URL', async () => {
    await render(UrlListComponent, { inputs: { urls: [] } });
    fireEvent.click(screen.getByText(/Agregar URL/i));
    expect(screen.getByPlaceholderText('https://…')).toBeInTheDocument();
  });

  it('should show error for invalid URL', async () => {
    await render(UrlListComponent, { inputs: { urls: [] } });
    fireEvent.click(screen.getByText(/Agregar URL/i));
    const urlInput = screen.getByPlaceholderText('https://…');
    fireEvent.input(urlInput, { target: { value: 'not-a-url' } });
    fireEvent.click(screen.getByRole('button', { name: /Agregar/i }));
    expect(screen.getByText(/URL inválida/i)).toBeInTheDocument();
  });

  it('should emit urlAdd for a valid URL', async () => {
    const spy = vi.fn();
    await render(UrlListComponent, {
      inputs: { urls: [] },
      on: { urlAdd: spy },
    });
    fireEvent.click(screen.getByText(/Agregar URL/i));
    const titleInput = screen.getByPlaceholderText('Título (opcional)');
    const urlInput = screen.getByPlaceholderText('https://…');
    fireEvent.input(titleInput, { target: { value: 'Mi ticket' } });
    fireEvent.input(urlInput, { target: { value: 'https://example.com' } });
    fireEvent.click(screen.getByRole('button', { name: /Agregar/i }));
    expect(spy).toHaveBeenCalledWith({ title: 'Mi ticket', url: 'https://example.com' });
  });

  it('should emit urlRemove when close button is clicked', async () => {
    const spy = vi.fn();
    await render(UrlListComponent, {
      inputs: { urls: URLS },
      on: { urlRemove: spy },
    });
    const removeBtn = screen.getByLabelText('Eliminar Jira Ticket');
    fireEvent.click(removeBtn);
    expect(spy).toHaveBeenCalledWith('u1');
  });
});
