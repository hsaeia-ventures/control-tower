import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

/** Payload emitted when a note is submitted. */
export interface NotePayload {
  content: string;
  authorId: string;
}

/**
 * Textarea + submit button for adding a note to a task.
 *
 * @example
 * <app-note-entry authorId="jesus-c" (noteSubmit)="onNote($event)" />
 */
@Component({
  selector: 'app-note-entry',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <div class="flex flex-col gap-2">
      <textarea
        class="w-full rounded-xl bg-surface-container-lowest px-3 py-2 text-sm
               text-on-surface placeholder:text-on-surface/40 resize-none
               border border-white/8 focus:border-primary/40
               outline-none transition-colors"
        rows="3"
        [placeholder]="placeholder()"
        [(ngModel)]="content"
        (keydown.ctrl.enter)="submit()"
        aria-label="Contenido de la nota"
      ></textarea>
      <div class="flex items-center justify-between">
        <span class="text-[11px] text-on-surface/30">Ctrl+Enter para enviar</span>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-semibold
                 bg-surface-container-highest text-on-surface/80
                 hover:bg-primary/20 hover:text-primary transition-colors
                 disabled:opacity-40 disabled:cursor-not-allowed"
          [disabled]="!content.trim()"
          (click)="submit()"
        >
          <span class="material-symbols-outlined text-[14px] leading-none">add_comment</span>
          Agregar nota
        </button>
      </div>
    </div>
  `,
})
export class NoteEntryComponent {
  readonly authorId = input.required<string>();
  readonly placeholder = input('Escribe una nota…');

  readonly noteSubmit = output<NotePayload>();

  protected content = '';

  protected submit(): void {
    const trimmed = this.content.trim();
    if (!trimmed) return;
    this.noteSubmit.emit({ content: trimmed, authorId: this.authorId() });
    this.content = '';
  }
}
