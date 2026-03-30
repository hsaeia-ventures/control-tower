import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from '../../services/toast.service';

/**
 * Snackbar host — renders all active toasts stacked in the bottom-right corner.
 * Place once in the layout shell.
 *
 * @example
 * <app-confirm-toast />
 */
@Component({
  selector: 'app-confirm-toast',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="fixed bottom-6 right-6 z-100 flex flex-col-reverse gap-2 pointer-events-none"
      aria-live="polite"
      aria-atomic="false"
    >
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="pointer-events-auto flex items-center gap-3 rounded-2xl px-4 py-3
                 bg-surface-container border border-white/8
                 shadow-xl shadow-black/40 min-w-64 max-w-sm
                 animate-in slide-in-from-bottom-2 fade-in duration-200"
          role="status"
        >
          <span
            class="material-symbols-outlined text-[20px] shrink-0"
            [style.color]="colorFor(toast.type)"
          >{{ iconFor(toast.type) }}</span>
          <span class="text-sm text-on-surface flex-1">{{ toast.message }}</span>
          <button
            type="button"
            class="material-symbols-outlined text-[16px] text-on-surface/40
                   hover:text-on-surface/80 transition-colors cursor-pointer"
            (click)="toastService.dismiss(toast.id)"
            aria-label="Cerrar notificación"
          >close</button>
        </div>
      }
    </div>
  `,
})
export class ConfirmToastComponent {
  protected readonly toastService = inject(ToastService);

  protected iconFor = ToastService.iconFor;
  protected colorFor = ToastService.colorFor;
}
