import { TeamMember } from '../models';

/**
 * Pre-loaded team members.
 * Each member has a role that determines their avatar color:
 *   TL  → Indigo (#bac3ff)
 *   Dev → Amber  (#ffb784)
 *   QA  → Mint   (#86efac)
 */
export const TEAM_MEMBERS: readonly TeamMember[] = [
  { id: 'jesus-c', name: 'JesúsC', shortName: 'JC', role: 'TL' },
  { id: 'jesus-g', name: 'JesúsG', shortName: 'JG', role: 'Dev' },
  { id: 'rafael', name: 'Rafael', shortName: 'RF', role: 'Dev' },
  { id: 'xavier', name: 'Xavier', shortName: 'XV', role: 'Dev' },
  { id: 'sebas-h', name: 'SebasH', shortName: 'SH', role: 'Dev' },
  { id: 'sebas-m', name: 'SebasM', shortName: 'SM', role: 'Dev' },
  { id: 'sianko', name: 'Sianko', shortName: 'SK', role: 'Dev' },
  { id: 'eduardo', name: 'Eduardo', shortName: 'ED', role: 'Dev' },
  { id: 'matias', name: 'Matías', shortName: 'MT', role: 'QA' },
  { id: 'javiera', name: 'Javiera', shortName: 'JV', role: 'QA' },
  { id: 'david', name: 'David', shortName: 'DV', role: 'QA' },
] as const;

/** Quick lookup map: member id → TeamMember */
export const TEAM_MEMBERS_MAP: ReadonlyMap<string, TeamMember> = new Map(
  TEAM_MEMBERS.map((m) => [m.id, m]),
);
