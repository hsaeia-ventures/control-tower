import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Floating action button that navigates to the task creation page.
 * Renders as a fixed circle in the bottom-right corner (desktop).
 * On mobile the layout shell already has a FAB in the bottom nav — this is for desktop/tablet.
 *
 * @example
 * <app-quick-add-fab />
 */
@Component({
  selector: 'app-quick-add-fab',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <a
      routerLink="/tasks/new"
      class="fixed bottom-8 right-8 z-30 hidden md:inline-flex items-center gap-2
             rounded-2xl px-5 py-3 font-semibold text-sm shadow-xl shadow-black/40
             text-surface-container-lowest transition-transform hover:scale-105 active:scale-95 focus:outline-none"
      style="background: linear-gradient(135deg, #bac3ff 0%, #4453a7 100%);"
      aria-label="Crear nueva tarea"
    >
      <span class="material-symbols-outlined text-[20px] leading-none">add</span>
      Nueva tarea
    </a>
  `,
})
export class QuickAddFabComponent {}
