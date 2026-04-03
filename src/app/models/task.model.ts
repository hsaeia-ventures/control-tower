/** Possible statuses for a task. */
export type TaskStatus = 'todo' | 'in-progress' | 'in-review' | 'blocked' | 'done';

/** Priority levels for a task. */
export type Priority = 'high' | 'medium' | 'low';

/** A comment/note attached to a task. */
export interface Note {
  readonly id: string;
  readonly content: string;
  readonly authorId: string;
  readonly createdAt: string; // ISO 8601
}

/** A reference URL attached to a task. */
export interface ReferenceUrl {
  readonly id: string;
  readonly title: string;
  readonly url: string;
}

/** Core task entity. */
export interface Task {
  readonly id: string;
  readonly title: string;
  readonly status: TaskStatus;
  readonly topicIds: string[];
  readonly featureIds: string[];
  readonly ownerIds: string[];
  readonly dueDate?: string; // ISO 8601
  readonly priority: Priority;
  readonly notes: Note[];
  readonly referenceUrls: ReferenceUrl[];
  readonly createdAt: string; // ISO 8601
  readonly updatedAt: string; // ISO 8601
}

/** All valid task statuses in display order. */
export const TASK_STATUSES: TaskStatus[] = ['todo', 'in-progress', 'in-review', 'blocked', 'done'];

/** All valid priorities in severity order. */
export const PRIORITIES: Priority[] = ['high', 'medium', 'low'];
