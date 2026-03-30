import { render, screen, fireEvent } from '@testing-library/angular';
import { StatusChipComponent } from './status-chip';
import { STATUS_CONFIG } from '../../data/status.data';

describe('StatusChipComponent', () => {
  it('should render the current status label', async () => {
    await render(StatusChipComponent, { inputs: { status: 'todo' } });
    expect(screen.getByText(STATUS_CONFIG['todo'].label)).toBeInTheDocument();
  });

  it('should show dropdown on click', async () => {
    await render(StatusChipComponent, { inputs: { status: 'todo' } });
    const chip = screen.getByRole('button');
    fireEvent.click(chip);
    // All status labels should now be visible in the dropdown
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getAllByRole('option').length).toBe(5);
  });

  it('should not show dropdown when readonly', async () => {
    await render(StatusChipComponent, { inputs: { status: 'todo', readonly: true } });
    const chip = screen.getByRole('button');
    fireEvent.click(chip);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('should emit statusChange when a new status is selected', async () => {
    const spy = vi.fn();
    await render(StatusChipComponent, {
      inputs: { status: 'todo' },
      on: { statusChange: spy },
    });
    // Open dropdown
    fireEvent.click(screen.getByRole('button'));
    // Click "In Progress" option
    const option = screen.getByRole('option', { name: /In Progress/i });
    fireEvent.click(option);
    expect(spy).toHaveBeenCalledWith('in-progress');
  });

  it('should not emit statusChange when same status is selected', async () => {
    const spy = vi.fn();
    await render(StatusChipComponent, {
      inputs: { status: 'todo' },
      on: { statusChange: spy },
    });
    fireEvent.click(screen.getByRole('button'));
    const option = screen.getByRole('option', { name: /To Do/i });
    fireEvent.click(option);
    expect(spy).not.toHaveBeenCalled();
  });

  it('should close dropdown after selection', async () => {
    await render(StatusChipComponent, { inputs: { status: 'todo' } });
    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByRole('option', { name: /In Progress/i }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});
