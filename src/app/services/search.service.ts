import { Injectable, signal } from '@angular/core';

/**
 * Shared service that holds the global search query.
 * The layout's search bar writes to this service,
 * and dashboard views consume it to filter tasks.
 */
@Injectable({ providedIn: 'root' })
export class SearchService {
  /** The current debounced search query. */
  readonly query = signal('');

  /** Update the search query. */
  setQuery(value: string): void {
    this.query.set(value);
  }

  /** Clear the search query. */
  clear(): void {
    this.query.set('');
  }
}
