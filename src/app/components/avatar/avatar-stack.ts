import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { AvatarComponent } from '../avatar/avatar';
import { TeamMember } from '../../models/team.model';

/**
 * Overlapping stack of up to `max` avatars with a "+N" overflow badge.
 *
 * @example
 * <app-avatar-stack [members]="task.owners" />
 */
@Component({
  selector: 'app-avatar-stack',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AvatarComponent],
  template: `
    <div class="flex items-center" [style.gap.px]="-overlap()">
      @for (m of visible(); track m.id) {
        <app-avatar
          [shortName]="m.shortName"
          [role]="m.role"
          [label]="m.name"
          [size]="size()"
          class="ring-2 ring-surface"
          style="margin-right: -8px;"
        />
      }
      @if (overflow() > 0) {
        <span
          class="inline-flex items-center justify-center rounded-full font-semibold leading-none select-none
                 bg-surface-container-highest text-on-surface border border-surface-container-highest"
          [style.width.px]="size()"
          [style.height.px]="size()"
          [style.font-size.px]="size() * 0.36"
          [style.box-shadow]="'0 0 0 2px #0b1326'"
          [style.margin-left.px]="8"
        >
          +{{ overflow() }}
        </span>
      }
    </div>
  `,
})
export class AvatarStackComponent {
  readonly members = input.required<TeamMember[]>();
  /** Maximum visible avatars before overflow badge. */
  readonly max = input(3);
  /** Diameter in px. */
  readonly size = input(28);
  /** Overlap in px (positive = overlap). */
  readonly overlap = input(8);

  readonly visible = computed(() => this.members().slice(0, this.max()));
  readonly overflow = computed(() => Math.max(0, this.members().length - this.max()));
}
