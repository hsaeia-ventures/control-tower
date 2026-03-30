import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Role } from '../../models/team.model';

/** Color map for each role. */
const ROLE_BG: Record<Role, string> = {
  TL: 'rgba(186,195,255,0.15)',
  Dev: 'rgba(255,183,132,0.15)',
  QA: 'rgba(134,239,172,0.15)',
};
const ROLE_BORDER: Record<Role, string> = {
  TL: '#bac3ff',
  Dev: '#ffb784',
  QA: '#86efac',
};
const ROLE_TEXT: Record<Role, string> = {
  TL: '#bac3ff',
  Dev: '#ffb784',
  QA: '#86efac',
};

/**
 * Displays a single avatar circle with role-based colours.
 *
 * @example
 * <app-avatar shortName="JC" role="TL" label="JesúsC" />
 */
@Component({
  selector: 'app-avatar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="relative inline-flex items-center justify-center rounded-full font-semibold leading-none select-none"
      [style.width.px]="size()"
      [style.height.px]="size()"
      [style.font-size.px]="size() * 0.36"
      [style.background]="bg"
      [style.border]="'1.5px solid ' + border"
      [style.color]="color"
      [style.box-shadow]="'0 0 0 2px #0b1326'"
      [attr.title]="label()"
      [attr.aria-label]="label()"
    >
      {{ shortName() }}
    </span>
  `,
})
export class AvatarComponent {
  readonly shortName = input.required<string>();
  readonly role = input.required<Role>();
  readonly label = input('');
  /** Diameter in px. Default 28. */
  readonly size = input(28);

  get bg(): string { return ROLE_BG[this.role()]; }
  get border(): string { return ROLE_BORDER[this.role()]; }
  get color(): string { return ROLE_TEXT[this.role()]; }
}
