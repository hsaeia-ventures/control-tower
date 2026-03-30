import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Priority } from '../../models/task.model';
import { PRIORITY_CONFIG } from '../../data/status.data';

/**
 * Small badge showing task priority (High / Medium / Low) with colour.
 *
 * @example
 * <app-priority-badge priority="high" />
 */
@Component({
  selector: 'app-priority-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
      [style.background]="cfg().bgColor"
      [style.color]="cfg().textColor"
    >
      <span class="material-symbols-outlined text-[13px] leading-none">{{ cfg().icon }}</span>
      {{ cfg().label }}
    </span>
  `,
})
export class PriorityBadgeComponent {
  readonly priority = input.required<Priority>();
  protected readonly cfg = computed(() => PRIORITY_CONFIG[this.priority()]);
}
