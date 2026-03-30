import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Direction of a KPI trend. */
export type TrendDirection = 'up' | 'down' | 'neutral';

/**
 * Metric card with a value, a label, and an optional trend indicator.
 *
 * @example
 * <app-kpi-card label="Total Tasks" [value]="42" trend="up" trendText="+3 hoy" />
 */
@Component({
  selector: 'app-kpi-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="flex flex-col gap-1 rounded-2xl bg-surface-container px-5 py-4 min-w-32"
    >
      <span class="text-2xl font-bold text-on-surface font-manrope leading-tight">
        {{ value() }}
      </span>
      <span class="text-xs text-on-surface/60 leading-tight">{{ label() }}</span>
      @if (trendText()) {
        <span
          class="mt-1 inline-flex items-center gap-0.5 text-[11px] font-medium"
          [class.text-success]="trend() === 'up'"
          [class.text-error]="trend() === 'down'"
          [class.text-on-surface/50]="trend() === 'neutral'"
        >
          <span class="material-symbols-outlined text-[13px] leading-none">
            {{ trend() === 'up' ? 'trending_up' : trend() === 'down' ? 'trending_down' : 'trending_flat' }}
          </span>
          {{ trendText() }}
        </span>
      }
    </div>
  `,
})
export class KpiCardComponent {
  readonly value = input.required<string | number>();
  readonly label = input.required<string>();
  readonly trend = input<TrendDirection>('neutral');
  readonly trendText = input('');
}
