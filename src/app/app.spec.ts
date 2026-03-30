import { render } from '@testing-library/angular';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  it('should create the app', async () => {
    const { fixture } = await render(App, {
      providers: [provideRouter(routes)],
    });
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should contain a router outlet', async () => {
    const { fixture } = await render(App, {
      providers: [provideRouter(routes)],
    });
    const outlet = fixture.nativeElement.querySelector('router-outlet');
    expect(outlet).toBeTruthy();
  });
});
