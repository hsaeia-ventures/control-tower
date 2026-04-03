import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Feature } from '../../models/feature.model';

/**
 * Compact chip that displays a product feature/functionality.
 * Shows the feature name (truncated) with the functional ID as a tooltip.
 *
 * @example
 * <app-feature-badge [feature]="feat" />
 */
@Component({
  selector: 'app-feature-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium
             bg-amber-400/10 text-amber-200/80 border border-amber-400/15
             max-w-44 min-w-0 overflow-hidden"
      [attr.title]="feature().id + ' · ' + feature().name"
    >
      <span class="material-symbols-outlined text-[11px] leading-none shrink-0 opacity-60">bolt</span>
      <span class="truncate">{{ feature().name }}</span>
    </span>
  `,
})
export class FeatureBadgeComponent {
  readonly feature = input.required<Feature>();
}
