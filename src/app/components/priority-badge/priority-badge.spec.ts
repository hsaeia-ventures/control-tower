import { render, screen } from '@testing-library/angular';
import { PriorityBadgeComponent } from './priority-badge';
import { PRIORITY_CONFIG } from '../../data/status.data';

describe('PriorityBadgeComponent', () => {
  it('should render High label and icon', async () => {
    await render(PriorityBadgeComponent, { inputs: { priority: 'high' } });
    expect(screen.getByText(PRIORITY_CONFIG['high'].label)).toBeInTheDocument();
    expect(screen.getByText(PRIORITY_CONFIG['high'].icon)).toBeInTheDocument();
  });

  it('should render Medium label', async () => {
    await render(PriorityBadgeComponent, { inputs: { priority: 'medium' } });
    expect(screen.getByText(PRIORITY_CONFIG['medium'].label)).toBeInTheDocument();
  });

  it('should render Low label', async () => {
    await render(PriorityBadgeComponent, { inputs: { priority: 'low' } });
    expect(screen.getByText(PRIORITY_CONFIG['low'].label)).toBeInTheDocument();
  });
});
