import { render, screen } from '@testing-library/angular';
import { TopicsManagerPage } from './topics-manager';

describe('TopicsManagerPage', () => {
  it('should render the page title', async () => {
    await render(TopicsManagerPage);
    expect(screen.getByText('Topics Manager')).toBeInTheDocument();
  });

  it('should render the subtitle', async () => {
    await render(TopicsManagerPage);
    expect(screen.getByText('Organize tasks into focused streams.')).toBeInTheDocument();
  });
});
