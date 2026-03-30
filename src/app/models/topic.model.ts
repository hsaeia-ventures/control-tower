/** A topic (category/tag) that groups related tasks. */
export interface Topic {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  readonly icon?: string;
  readonly color?: string;
}
