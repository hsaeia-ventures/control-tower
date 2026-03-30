import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { TaskStatus, TASK_STATUSES } from '../../models/task.model';
import { STATUS_CONFIG } from '../../data/status.data';

/**
 * Pill badge showing task status with a coloured dot.
 * Clicking it opens an inline dropdown to change status.
 *
 * @example
 * <app-status-chip [status]="task.status" (statusChange)="onStatusChange($event)" />
 */
@Component({
  selector: 'app-status-chip',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative inline-block">
      <!-- Chip trigger -->
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium
               border border-transparent transition-all cursor-pointer
               hover:border-white/10 focus:outline-none focus:ring-1 focus:ring-primary/50"
        [style.background]="cfg().bgColor"
        [style.color]="cfg().textColor"
        (click)="toggleDropdown()"
        [attr.aria-expanded]="open()"
        aria-haspopup="listbox"
      >
        <span
          class="w-1.5 h-1.5 rounded-full shrink-0"
          [style.background]="cfg().dotColor"
        ></span>
        {{ cfg().label }}
        @if (!readonly()) {
          <span class="material-symbols-outlined text-[10px] leading-none opacity-60">
            expand_more
          </span>
        }
      </button>

      <!-- Dropdown -->
      @if (open() && !readonly()) {
        <!-- Backdrop -->
        <div
          class="fixed inset-0 z-40"
          (click)="close()"
          aria-hidden="true"
        ></div>

        <ul
          role="listbox"
          class="absolute left-0 top-full mt-1 z-50 min-w-40
                 rounded-xl border border-white/8 bg-surface-container shadow-xl shadow-black/40
                 py-1 focus:outline-none"
          (keydown.escape)="close()"
        >
          @for (s of allStatuses; track s) {
            <li
              role="option"
              [attr.aria-selected]="s === status()"
              class="flex items-center gap-2 px-3 py-2 text-xs cursor-pointer
                     hover:bg-white/5 transition-colors"
              [style.color]="cfgFor(s).textColor"
              (click)="select(s)"
            >
              <span
                class="w-1.5 h-1.5 rounded-full shrink-0"
                [style.background]="cfgFor(s).dotColor"
              ></span>
              {{ cfgFor(s).label }}
              @if (s === status()) {
                <span class="ml-auto material-symbols-outlined text-[12px] opacity-60">check</span>
              }
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class StatusChipComponent {
  readonly status = input.required<TaskStatus>();
  /** When true the chip is display-only (no dropdown). */
  readonly readonly = input(false);

  /** Emits when the user picks a new status. */
  readonly statusChange = output<TaskStatus>();

  protected readonly allStatuses = TASK_STATUSES;
  protected readonly open = signal(false);

  protected readonly cfg = computed(() => STATUS_CONFIG[this.status()]);

  protected cfgFor(s: TaskStatus) {
    return STATUS_CONFIG[s];
  }

  protected toggleDropdown(): void {
    if (!this.readonly()) this.open.update((v) => !v);
  }

  protected close(): void {
    this.open.set(false);
  }

  protected select(s: TaskStatus): void {
    this.close();
    if (s !== this.status()) this.statusChange.emit(s);
  }
}
