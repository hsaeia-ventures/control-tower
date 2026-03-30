import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Full-area empty state placeholder with icon, message and optional CTA.
 *
 * @example
 * <app-empty-state icon="task_alt" message="No hay tareas" ctaLabel="Crear tarea" ctaLink="/tasks/new" />
 */
@Component({
  selector: 'app-empty-state',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <div class="flex flex-col items-center justify-center gap-4 py-16 px-6 text-center">
      <span
        class="material-symbols-outlined text-[56px] text-on-surface/20 select-none"
      >{{ icon() }}</span>
      <p class="text-on-surface/50 text-sm max-w-xs">{{ message() }}</p>
      @if (ctaLabel() && ctaLink()) {
        <a
          [routerLink]="ctaLink()"
          class="inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-semibold
                 text-surface-container-lowest transition-transform hover:scale-105"
          style="background: linear-gradient(135deg, #bac3ff 0%, #4453a7 100%);"
        >
          <span class="material-symbols-outlined text-[18px] leading-none">add</span>
          {{ ctaLabel() }}
        </a>
      }
      @if (ctaLabel() && !ctaLink()) {
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-semibold
                 text-surface-container-lowest transition-transform hover:scale-105"
          style="background: linear-gradient(135deg, #bac3ff 0%, #4453a7 100%);"
          (click)="ctaClick.emit()"
        >
          <span class="material-symbols-outlined text-[18px] leading-none">add</span>
          {{ ctaLabel() }}
        </button>
      }
    </div>
  `,
})
export class EmptyStateComponent {
  readonly icon = input('inbox');
  readonly message = input('No hay datos disponibles.');
  readonly ctaLabel = input('');
  /** If set, the CTA renders as a RouterLink. Otherwise as a button emitting ctaClick. */
  readonly ctaLink = input('');
  readonly ctaClick = output<void>();
}
