import { render, screen, fireEvent } from '@testing-library/angular';
import { NoteEntryComponent } from './note-entry';

describe('NoteEntryComponent', () => {
  it('should render the textarea', async () => {
    await render(NoteEntryComponent, { inputs: { authorId: 'author-1' } });
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('should disable submit button when textarea is empty', async () => {
    await render(NoteEntryComponent, { inputs: { authorId: 'author-1' } });
    const btn = screen.getByRole('button', { name: /Agregar nota/i });
    expect(btn).toBeDisabled();
  });

  it('should enable submit button when textarea has content', async () => {
    await render(NoteEntryComponent, { inputs: { authorId: 'author-1' } });
    const textarea = screen.getByRole('textbox');
    fireEvent.input(textarea, { target: { value: 'Mi nota' } });
    expect(screen.getByRole('button', { name: /Agregar nota/i })).not.toBeDisabled();
  });

  it('should emit noteSubmit with content and authorId', async () => {
    const spy = vi.fn();
    await render(NoteEntryComponent, {
      inputs: { authorId: 'jesus-c' },
      on: { noteSubmit: spy },
    });
    const textarea = screen.getByRole('textbox');
    fireEvent.input(textarea, { target: { value: 'Nota de prueba' } });
    fireEvent.click(screen.getByRole('button', { name: /Agregar nota/i }));
    expect(spy).toHaveBeenCalledWith({ content: 'Nota de prueba', authorId: 'jesus-c' });
  });

  it('should clear textarea after submitting (button re-disables)', async () => {
    await render(NoteEntryComponent, { inputs: { authorId: 'author-1' } });
    const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;
    fireEvent.input(textarea, { target: { value: 'Contenido' } });
    fireEvent.click(screen.getByRole('button', { name: /Agregar nota/i }));
    // After submit the button should be disabled again (content cleared)
    expect(screen.getByRole('button', { name: /Agregar nota/i })).toBeDisabled();
  });
});
