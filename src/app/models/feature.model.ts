/**
 * A product feature/functionality that a task belongs to.
 * The `id` is the functional identifier (e.g. 'TD_WPE_0126')
 * and `name` is the human-readable display name.
 */
export interface Feature {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
}
