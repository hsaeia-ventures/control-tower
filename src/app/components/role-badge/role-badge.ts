import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Role } from '../../models/team.model';

const ROLE_STYLE: Record<Role, { bg: string; text: string }> = {
  TL:  { bg: 'rgba(186,195,255,0.15)', text: '#bac3ff' },
  Dev: { bg: 'rgba(255,183,132,0.15)', text: '#ffb784' },
  QA:  { bg: 'rgba(134,239,172,0.15)', text: '#86efac' },
};

/**
 * Tiny pill badge showing a team member's role.
 *
 * @example
 * <app-role-badge role="TL" />
 */
@Component({
  selector: 'app-role-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold leading-none tracking-wide"
      [style.background]="style.bg"
      [style.color]="style.text"
    >
      {{ role() }}
    </span>
  `,
})
export class RoleBadgeComponent {
  readonly role = input.required<Role>();
  get style() { return ROLE_STYLE[this.role()]; }
}
