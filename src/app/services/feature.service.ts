import { computed, inject, Injectable, signal } from '@angular/core';
import { Feature } from '../models/feature.model';
import { DEFAULT_FEATURES } from '../data/features.data';
import { StorageService } from './storage.service';

/**
 * Reactive feature management service.
 * Pre-seeds the 30 default functionalities on first run.
 * Open-ended: new features can be added at any time.
 */
@Injectable({ providedIn: 'root' })
export class FeatureService {
  private readonly storage = inject(StorageService);

  /** In-memory reactive store. */
  readonly features = signal<Feature[]>([]);

  /** Whether the initial load has completed. */
  readonly loaded = signal(false);

  /** Total feature count. */
  readonly totalCount = computed(() => this.features().length);

  // ── Lifecycle ────────────────────────────────────

  /**
   * Load features from IndexedDB. If none exist, seed with DEFAULT_FEATURES.
   * Call once at app startup or before the feature list is needed.
   */
  async loadFromStorage(): Promise<void> {
    let features = await this.storage.getAll('features');

    if (features.length === 0) {
      await this.storage.putMany('features', [...DEFAULT_FEATURES]);
      features = [...DEFAULT_FEATURES];
    }

    this.features.set(features);
    this.loaded.set(true);
  }

  // ── Query helpers ────────────────────────────────

  /** Get a single feature by its functional ID. */
  getFeatureById(id: string): Feature | undefined {
    return this.features().find((f) => f.id === id);
  }

  // ── CRUD ─────────────────────────────────────────

  /** Add a new feature. */
  async addFeature(feature: Feature): Promise<Feature> {
    await this.storage.put('features', feature);
    this.features.update((list) => [...list, feature]);
    return feature;
  }

  /** Update an existing feature. */
  async updateFeature(id: string, changes: Partial<Omit<Feature, 'id'>>): Promise<Feature | undefined> {
    const current = this.features().find((f) => f.id === id);
    if (!current) return undefined;

    const updated: Feature = { ...current, ...changes };
    await this.storage.put('features', updated);
    this.features.update((list) => list.map((f) => (f.id === id ? updated : f)));
    return updated;
  }

  /** Delete a feature by ID. */
  async deleteFeature(id: string): Promise<boolean> {
    const exists = this.features().some((f) => f.id === id);
    if (!exists) return false;

    await this.storage.delete('features', id);
    this.features.update((list) => list.filter((f) => f.id !== id));
    return true;
  }
}
