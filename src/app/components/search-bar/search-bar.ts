import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  OnInit,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

/**
 * Glassmorphism search input with 300 ms debounce.
 * Emits `queryChange` with the debounced string.
 *
 * @example
 * <app-search-bar placeholder="Buscar tareas..." (queryChange)="onSearch($event)" />
 */
@Component({
  selector: 'app-search-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <div class="relative flex items-center">
      <span class="material-symbols-outlined absolute left-3 text-on-surface/40 text-[18px] pointer-events-none select-none">
        search
      </span>
      <input
        #searchInput
        type="search"
        class="bg-surface-container-lowest rounded-xl pl-9 pr-4 py-2 w-full text-sm
               text-on-surface placeholder:text-on-surface/40
               border-none outline-none
               focus:ring-1 focus:ring-primary/50 transition-all"
        [placeholder]="placeholder()"
        [ngModel]="value()"
        (ngModelChange)="onInput($event)"
        autocomplete="off"
        spellcheck="false"
        aria-label="Buscar"
      />
      @if (value()) {
        <button
          type="button"
          class="absolute right-2.5 material-symbols-outlined text-[16px] text-on-surface/40
                 hover:text-on-surface/80 transition-colors cursor-pointer"
          (click)="clear()"
          aria-label="Limpiar búsqueda"
        >close</button>
      }
    </div>
  `,
})
export class SearchBarComponent implements OnInit {
  readonly placeholder = input('Buscar…');
  readonly queryChange = output<string>();

  protected readonly value = signal('');

  private readonly searchInputRef = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly input$ = new Subject<string>();
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.input$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe((q) => this.queryChange.emit(q));
  }

  /** Programmatically focus the search input. */
  focusInput(): void {
    this.searchInputRef()?.nativeElement.focus();
  }

  protected onInput(v: string): void {
    this.value.set(v);
    this.input$.next(v);
  }

  protected clear(): void {
    this.value.set('');
    this.input$.next('');
  }
}
