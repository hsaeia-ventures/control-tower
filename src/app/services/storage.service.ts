import { Injectable } from '@angular/core';
import { openDB, DBSchema, IDBPDatabase, StoreNames } from 'idb';
import { Task } from '../models/task.model';
import { Topic } from '../models/topic.model';
import { Feature } from '../models/feature.model';

/** Schema definition for the IndexedDB database. */
export interface TaskControlTowerDB extends DBSchema {
  tasks: {
    key: string;
    value: Task;
    indexes: {
      'by-status': string;
      'by-priority': string;
    };
  };
  topics: {
    key: string;
    value: Topic;
  };
  features: {
    key: string;
    value: Feature;
  };
}

type StoreName = StoreNames<TaskControlTowerDB>;

const DB_NAME = 'task-control-tower-db';
const DB_VERSION = 2;

/**
 * Generic CRUD abstraction over IndexedDB using the `idb` wrapper.
 * Provides typed access to `tasks`, `topics` and `features` stores.
 */
@Injectable({ providedIn: 'root' })
export class StorageService {
  private dbPromise: Promise<IDBPDatabase<TaskControlTowerDB>> | null = null;

  /** Lazily opens (or creates) the database. */
  private getDb(): Promise<IDBPDatabase<TaskControlTowerDB>> {
    if (!this.dbPromise) {
      this.dbPromise = openDB<TaskControlTowerDB>(DB_NAME, DB_VERSION, {
        upgrade(db) {
          // Tasks store with indexes
          if (!db.objectStoreNames.contains('tasks')) {
            const taskStore = db.createObjectStore('tasks', { keyPath: 'id' });
            taskStore.createIndex('by-status', 'status');
            taskStore.createIndex('by-priority', 'priority');
          }
          // Topics store
          if (!db.objectStoreNames.contains('topics')) {
            db.createObjectStore('topics', { keyPath: 'id' });
          }
          // Features store (added in DB v2)
          if (!db.objectStoreNames.contains('features')) {
            db.createObjectStore('features', { keyPath: 'id' });
          }
        },
      });
    }
    return this.dbPromise;
  }

  /** Get all records from a store. */
  async getAll<K extends StoreName>(storeName: K): Promise<TaskControlTowerDB[K]['value'][]> {
    const db = await this.getDb();
    return db.getAll(storeName);
  }

  /** Get a single record by its key. */
  async getById<K extends StoreName>(
    storeName: K,
    id: TaskControlTowerDB[K]['key'],
  ): Promise<TaskControlTowerDB[K]['value'] | undefined> {
    const db = await this.getDb();
    return db.get(storeName, id);
  }

  /** Add or update a record (upsert). */
  async put<K extends StoreName>(
    storeName: K,
    value: TaskControlTowerDB[K]['value'],
  ): Promise<TaskControlTowerDB[K]['key']> {
    const db = await this.getDb();
    return db.put(storeName, value);
  }

  /** Delete a record by its key. */
  async delete<K extends StoreName>(
    storeName: K,
    id: TaskControlTowerDB[K]['key'],
  ): Promise<void> {
    const db = await this.getDb();
    return db.delete(storeName, id);
  }

  /** Clear all records from a store. */
  async clear<K extends StoreName>(storeName: K): Promise<void> {
    const db = await this.getDb();
    return db.clear(storeName);
  }

  /** Bulk-put multiple records in a single transaction. */
  async putMany<K extends StoreName>(
    storeName: K,
    values: TaskControlTowerDB[K]['value'][],
  ): Promise<void> {
    const db = await this.getDb();
    const tx = db.transaction(storeName, 'readwrite');
    await Promise.all([...values.map((v) => tx.store.put(v)), tx.done]);
  }

  /**
   * Delete the entire database. Useful for testing or data reset.
   * After calling this, the next operation will re-create the DB.
   */
  async destroyDatabase(): Promise<void> {
    if (this.dbPromise) {
      const db = await this.dbPromise;
      db.close();
      this.dbPromise = null;
    }
    const { deleteDB } = await import('idb');
    await deleteDB(DB_NAME);
  }
}
