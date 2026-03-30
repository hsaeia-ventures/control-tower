import { render, screen } from '@testing-library/angular';
import { KpiCardComponent } from './kpi-card';

describe('KpiCardComponent', () => {
  it('should render value and label', async () => {
    await render(KpiCardComponent, { inputs: { value: 42, label: 'Total Tasks' } });
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('Total Tasks')).toBeInTheDocument();
  });

  it('should render trendText when provided', async () => {
    await render(KpiCardComponent, {
      inputs: { value: '75%', label: 'Completadas', trend: 'up', trendText: '+5 hoy' },
    });
    expect(screen.getByText('+5 hoy')).toBeInTheDocument();
    expect(screen.getByText('trending_up')).toBeInTheDocument();
  });

  it('should not render trend section when trendText is empty', async () => {
    await render(KpiCardComponent, { inputs: { value: 10, label: 'Tareas' } });
    expect(screen.queryByText('trending_up')).not.toBeInTheDocument();
  });

  it('should render trending_down icon for down trend', async () => {
    await render(KpiCardComponent, {
      inputs: { value: 3, label: 'Bloqueadas', trend: 'down', trendText: '-2' },
    });
    expect(screen.getByText('trending_down')).toBeInTheDocument();
  });
});
