import { render, screen } from '@testing-library/angular';
import { DashboardListPage } from './dashboard-list';

describe('DashboardListPage', () => {
  it('should render the page title', async () => {
    await render(DashboardListPage);
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('should render the project overview label', async () => {
    await render(DashboardListPage);
    expect(screen.getByText('Project Overview')).toBeInTheDocument();
  });
});
