import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Topic } from '../../models/topic.model';

/**
 * Pill tag for a task topic/category.
 *
 * @example
 * <app-topic-tag [topic]="myTopic" />
 */
@Component({
  selector: 'app-topic-tag',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium
             bg-secondary-container text-on-surface/80 max-w-36 min-w-0 overflow-hidden"
      [attr.title]="topic().name"
    >
      @if (topic().icon) {
        <span class="material-symbols-outlined text-[13px] leading-none shrink-0">{{ topic().icon }}</span>
      }
      <span class="truncate">{{ topic().name }}</span>
    </span>
  `,
})
export class TopicTagComponent {
  readonly topic = input.required<Topic>();
}
