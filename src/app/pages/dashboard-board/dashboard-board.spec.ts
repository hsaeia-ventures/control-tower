import { render, screen } from '@testing-library/angular';
import { DashboardBoardPage } from './dashboard-board';

describe('DashboardBoardPage', () => {
  it('should render the page title', async () => {
    await render(DashboardBoardPage);
    expect(screen.getByText('Board')).toBeInTheDocument();
  });
});
