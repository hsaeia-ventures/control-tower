import { render, screen } from '@testing-library/angular';
import { provideRouter } from '@angular/router';
import { LayoutComponent } from './layout';
import { routes } from '../app.routes';

async function setupLayout() {
  return render(LayoutComponent, {
    providers: [provideRouter(routes)],
  });
}

describe('LayoutComponent', () => {
  it('should render the brand name in sidebar', async () => {
    await setupLayout();
    expect(screen.getAllByText('Control Tower').length).toBeGreaterThan(0);
  });

  it('should render sidebar navigation links', async () => {
    await setupLayout();
    expect(screen.getAllByText('Dashboard').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Board').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Topics').length).toBeGreaterThan(0);
  });

  it('should render top nav bar with app title', async () => {
    await setupLayout();
    expect(screen.getByText('Task Control Tower')).toBeInTheDocument();
  });

  it('should render Quick Add button', async () => {
    await setupLayout();
    expect(screen.getByText('Quick Add')).toBeInTheDocument();
  });

  it('should render user avatar placeholder', async () => {
    await setupLayout();
    expect(screen.getByText('JC')).toBeInTheDocument();
  });

  it('should render a search input', async () => {
    await setupLayout();
    expect(screen.getAllByPlaceholderText('Search tasks… (Ctrl+K)').length).toBeGreaterThan(0);
  });

  it('should contain a router outlet', async () => {
    const { fixture } = await setupLayout();
    const outlet = fixture.nativeElement.querySelector('router-outlet');
    expect(outlet).toBeTruthy();
  });

  it('should toggle mobile menu state', async () => {
    const { fixture } = await setupLayout();
    const component = fixture.componentInstance;

    // Mobile menu starts closed — verify no dialog is present
    expect(fixture.nativeElement.querySelector('dialog')).toBeNull();

    // Open mobile menu
    component.toggleMobileMenu();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('dialog')).toBeTruthy();

    // Close mobile menu
    component.closeMobileMenu();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('dialog')).toBeNull();
  });

  it('should toggle mobile search state', async () => {
    const { fixture } = await setupLayout();
    const component = fixture.componentInstance;

    // Mobile search starts closed
    component.toggleMobileSearch();
    fixture.detectChanges();

    // Should now have a mobile search bar rendered
    const searchBars = fixture.nativeElement.querySelectorAll('app-search-bar');
    expect(searchBars.length).toBe(2); // desktop + mobile
  });

  it('should close mobile search on Escape', async () => {
    const { fixture } = await setupLayout();
    const component = fixture.componentInstance;

    component.toggleMobileSearch();
    fixture.detectChanges();

    // Press Escape
    component.onGlobalKeydown(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    const searchBars = fixture.nativeElement.querySelectorAll('app-search-bar');
    expect(searchBars.length).toBe(1); // only desktop remains
  });

  it('should render export and import buttons in sidebar', async () => {
    await setupLayout();
    expect(screen.getByText('Export JSON')).toBeInTheDocument();
    expect(screen.getByText('Import JSON')).toBeInTheDocument();
  });
});
