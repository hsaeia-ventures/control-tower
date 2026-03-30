import { render, screen } from '@testing-library/angular';
import { App } from './app';

describe('App', () => {
  it('should create the app', async () => {
    const { fixture } = await render(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render title', async () => {
    await render(App);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Hello, task-control-tower');
  });
});
