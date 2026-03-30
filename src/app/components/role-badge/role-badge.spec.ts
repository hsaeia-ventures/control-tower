import { render, screen } from '@testing-library/angular';
import { RoleBadgeComponent } from './role-badge';

describe('RoleBadgeComponent', () => {
  it('should render TL', async () => {
    await render(RoleBadgeComponent, { inputs: { role: 'TL' } });
    expect(screen.getByText('TL')).toBeInTheDocument();
  });

  it('should render Dev', async () => {
    await render(RoleBadgeComponent, { inputs: { role: 'Dev' } });
    expect(screen.getByText('Dev')).toBeInTheDocument();
  });

  it('should render QA', async () => {
    await render(RoleBadgeComponent, { inputs: { role: 'QA' } });
    expect(screen.getByText('QA')).toBeInTheDocument();
  });

  it('should apply indigo color for TL', async () => {
    await render(RoleBadgeComponent, { inputs: { role: 'TL' } });
    const el = screen.getByText('TL');
    expect(el.style.color).toBe('rgb(186, 195, 255)');
  });
});
