import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ReferenceUrl } from '../../models/task.model';

/** Payload when a new URL is added. */
export interface UrlPayload {
  title: string;
  url: string;
}

/** Payload when an existing URL is edited. */
export interface UrlEditPayload {
  id: string;
  title: string;
  url: string;
}

/** Simple URL validation (must start with http:// or https://). */
function isValidUrl(raw: string): boolean {
  try {
    const u = new URL(raw.trim());
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Editable list of reference URLs.
 * Emits `urlAdd` when a new entry is confirmed, `urlRemove` with the ID to delete.
 *
 * @example
 * <app-url-list [urls]="task.referenceUrls" (urlAdd)="onAdd($event)" (urlRemove)="onRemove($event)" />
 */
@Component({
  selector: 'app-url-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <div class="flex flex-col gap-2">
      <!-- Existing URLs -->
      @for (ref of urls(); track ref.id) {
        @if (editingId() === ref.id) {
          <!-- Inline edit form -->
          <div class="flex flex-col gap-1.5 rounded-xl border border-primary/30 bg-surface-container-lowest p-3">
            <input
              type="text"
              class="rounded-lg bg-surface-container px-3 py-1.5 text-sm text-on-surface
                     placeholder:text-on-surface/40 border border-white/8 focus:border-primary/40
                     outline-none transition-colors"
              placeholder="Título (opcional)"
              [(ngModel)]="editTitle"
            />
            <input
              type="url"
              class="rounded-lg bg-surface-container px-3 py-1.5 text-sm text-on-surface
                     placeholder:text-on-surface/40 border border-white/8 focus:border-primary/40
                     outline-none transition-colors"
              [class.border-error]="editUrlError()"
              placeholder="https://…"
              [(ngModel)]="editUrl"
              (ngModelChange)="editUrlError.set(false)"
              (keydown.enter)="confirmEdit()"
              (keydown.escape)="cancelEdit()"
            />
            @if (editUrlError()) {
              <p class="text-[11px] text-error">URL inválida. Debe comenzar con https://</p>
            }
            <div class="flex gap-2 justify-end mt-1">
              <button
                type="button"
                class="text-xs text-on-surface/50 hover:text-on-surface/80 transition-colors px-2 py-1"
                (click)="cancelEdit()"
              >Cancelar</button>
              <button
                type="button"
                class="inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-semibold
                       bg-primary/20 text-primary hover:bg-primary/30 transition-colors"
                (click)="confirmEdit()"
              >
                <span class="material-symbols-outlined text-[13px] leading-none">check</span>
                Guardar
              </button>
            </div>
          </div>
        } @else {
          <!-- Read-only row -->
          <div class="flex items-center gap-2 rounded-xl bg-surface-container px-3 py-2 group">
            <span class="material-symbols-outlined text-[16px] text-on-surface/40 shrink-0">link</span>
            <a
              [href]="ref.url"
              target="_blank"
              rel="noopener noreferrer"
              class="flex-1 text-sm text-primary truncate hover:underline"
              [attr.title]="ref.url"
            >{{ ref.title || ref.url }}</a>
            <button
              type="button"
              class="material-symbols-outlined text-[16px] text-on-surface/30 opacity-0 group-hover:opacity-100
                     hover:text-primary transition-all cursor-pointer"
              (click)="startEdit(ref)"
              [attr.aria-label]="'Editar ' + (ref.title || ref.url)"
            >edit</button>
            <button
              type="button"
              class="material-symbols-outlined text-[16px] text-on-surface/30 opacity-0 group-hover:opacity-100
                     hover:text-error transition-all cursor-pointer"
              (click)="urlRemove.emit(ref.id)"
              [attr.aria-label]="'Eliminar ' + (ref.title || ref.url)"
            >close</button>
          </div>
        }
      }

      <!-- Add new URL -->
      @if (adding()) {
        <div class="flex flex-col gap-1.5 rounded-xl border border-white/8 bg-surface-container-lowest p-3">
          <input
            type="text"
            class="rounded-lg bg-surface-container px-3 py-1.5 text-sm text-on-surface
                   placeholder:text-on-surface/40 border border-white/8 focus:border-primary/40
                   outline-none transition-colors"
            placeholder="Título (opcional)"
            [(ngModel)]="newTitle"
          />
          <input
            type="url"
            class="rounded-lg bg-surface-container px-3 py-1.5 text-sm text-on-surface
                   placeholder:text-on-surface/40 border border-white/8 focus:border-primary/40
                   outline-none transition-colors"
            [class.border-error]="urlError()"
            placeholder="https://…"
            [(ngModel)]="newUrl"
            (ngModelChange)="urlError.set(false)"
            (keydown.enter)="confirmAdd()"
            (keydown.escape)="cancelAdd()"
            #urlInput
          />
          @if (urlError()) {
            <p class="text-[11px] text-error">URL inválida. Debe comenzar con https://</p>
          }
          <div class="flex gap-2 justify-end mt-1">
            <button
              type="button"
              class="text-xs text-on-surface/50 hover:text-on-surface/80 transition-colors px-2 py-1"
              (click)="cancelAdd()"
            >Cancelar</button>
            <button
              type="button"
              class="inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-semibold
                     bg-primary/20 text-primary hover:bg-primary/30 transition-colors"
              (click)="confirmAdd()"
            >
              <span class="material-symbols-outlined text-[13px] leading-none">add</span>
              Agregar
            </button>
          </div>
        </div>
      } @else {
        <button
          type="button"
          class="inline-flex items-center gap-1.5 text-xs text-on-surface/50
                 hover:text-primary transition-colors w-fit"
          (click)="startAdd()"
        >
          <span class="material-symbols-outlined text-[15px] leading-none">add_link</span>
          Agregar URL
        </button>
      }
    </div>
  `,
})
export class UrlListComponent {
  readonly urls = input<ReferenceUrl[]>([]);
  readonly urlAdd = output<UrlPayload>();
  readonly urlRemove = output<string>();
  readonly urlEdit = output<UrlEditPayload>();

  protected readonly adding = signal(false);
  protected readonly urlError = signal(false);
  protected newTitle = '';
  protected newUrl = '';

  protected readonly editingId = signal<string | null>(null);
  protected readonly editUrlError = signal(false);
  protected editTitle = '';
  protected editUrl = '';

  protected startAdd(): void {
    this.newTitle = '';
    this.newUrl = '';
    this.urlError.set(false);
    this.adding.set(true);
  }

  protected cancelAdd(): void {
    this.adding.set(false);
  }

  protected confirmAdd(): void {
    if (!isValidUrl(this.newUrl)) {
      this.urlError.set(true);
      return;
    }
    this.urlAdd.emit({ title: this.newTitle.trim() || this.newUrl.trim(), url: this.newUrl.trim() });
    this.adding.set(false);
  }

  protected startEdit(ref: ReferenceUrl): void {
    this.editingId.set(ref.id);
    this.editTitle = ref.title ?? '';
    this.editUrl = ref.url;
    this.editUrlError.set(false);
  }

  protected cancelEdit(): void {
    this.editingId.set(null);
  }

  protected confirmEdit(): void {
    if (!isValidUrl(this.editUrl)) {
      this.editUrlError.set(true);
      return;
    }
    this.urlEdit.emit({
      id: this.editingId()!,
      title: this.editTitle.trim() || this.editUrl.trim(),
      url: this.editUrl.trim(),
    });
    this.editingId.set(null);
  }
}
