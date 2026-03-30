import { Component, HostListener, inject, signal, viewChild } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ConfirmToastComponent } from '../components/confirm-toast/confirm-toast';
import { QuickAddFabComponent } from '../components/quick-add-fab/quick-add-fab';
import { SearchBarComponent } from '../components/search-bar/search-bar';
import { SearchService } from '../services/search.service';
import { DataService } from '../services/data.service';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ConfirmToastComponent, QuickAddFabComponent, SearchBarComponent],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class LayoutComponent {
  protected readonly searchService = inject(SearchService);
  protected readonly dataService = inject(DataService);
  private readonly router = inject(Router);
  protected readonly mobileMenuOpen = signal(false);
  protected readonly mobileSearchOpen = signal(false);

  private readonly desktopSearchBar = viewChild<SearchBarComponent>('desktopSearch');
  private readonly mobileSearchBar = viewChild<SearchBarComponent>('mobileSearch');

  @HostListener('document:keydown', ['$event'])
  onGlobalKeydown(event: KeyboardEvent): void {
    // Ctrl+K / Cmd+K → focus search bar
    if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
      event.preventDefault();
      const desktop = this.desktopSearchBar();
      if (desktop && window.innerWidth >= 768) {
        desktop.focusInput();
      } else {
        this.mobileSearchOpen.set(true);
        setTimeout(() => this.mobileSearchBar()?.focusInput());
      }
    }
    // Ctrl+N / Cmd+N → new task
    if ((event.ctrlKey || event.metaKey) && event.key === 'n') {
      event.preventDefault();
      this.router.navigate(['/tasks/new']);
    }
    // Escape → close mobile search / menu
    if (event.key === 'Escape') {
      if (this.mobileSearchOpen()) this.mobileSearchOpen.set(false);
      if (this.mobileMenuOpen()) this.mobileMenuOpen.set(false);
    }
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((v) => !v);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  toggleMobileSearch(): void {
    this.mobileSearchOpen.update((v) => !v);
    if (this.mobileSearchOpen()) {
      setTimeout(() => this.mobileSearchBar()?.focusInput());
    }
  }
}
