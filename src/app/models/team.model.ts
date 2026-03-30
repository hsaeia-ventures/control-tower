/** Roles available in the team. */
export type Role = 'TL' | 'Dev' | 'QA';

/** A member of the team. */
export interface TeamMember {
  readonly id: string;
  readonly name: string;
  readonly shortName: string;
  readonly role: Role;
}

/** Maps each role to its design-system color token value. */
export const ROLE_COLORS: Record<Role, string> = {
  TL: '#bac3ff',
  Dev: '#ffb784',
  QA: '#86efac',
};
