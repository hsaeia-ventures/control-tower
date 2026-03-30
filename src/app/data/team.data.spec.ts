import { TEAM_MEMBERS, TEAM_MEMBERS_MAP } from './team.data';

describe('Team Data', () => {
  it('should have exactly 11 team members', () => {
    expect(TEAM_MEMBERS).toHaveLength(11);
  });

  it('should have exactly 1 TL', () => {
    const tls = TEAM_MEMBERS.filter((m) => m.role === 'TL');
    expect(tls).toHaveLength(1);
    expect(tls[0].name).toBe('JesúsC');
  });

  it('should have exactly 7 Devs', () => {
    const devs = TEAM_MEMBERS.filter((m) => m.role === 'Dev');
    expect(devs).toHaveLength(7);
  });

  it('should have exactly 3 QAs', () => {
    const qas = TEAM_MEMBERS.filter((m) => m.role === 'QA');
    expect(qas).toHaveLength(3);
  });

  it('should have unique IDs for all members', () => {
    const ids = TEAM_MEMBERS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('should have unique shortNames for all members', () => {
    const shortNames = TEAM_MEMBERS.map((m) => m.shortName);
    expect(new Set(shortNames).size).toBe(shortNames.length);
  });

  it('should have a TEAM_MEMBERS_MAP with all members accessible by id', () => {
    expect(TEAM_MEMBERS_MAP.size).toBe(11);
    expect(TEAM_MEMBERS_MAP.get('jesus-c')?.name).toBe('JesúsC');
    expect(TEAM_MEMBERS_MAP.get('rafael')?.role).toBe('Dev');
    expect(TEAM_MEMBERS_MAP.get('matias')?.role).toBe('QA');
  });

  it('every member should have a non-empty shortName of 2 characters', () => {
    for (const member of TEAM_MEMBERS) {
      expect(member.shortName).toHaveLength(2);
    }
  });

  it('should contain all expected member names', () => {
    const names = TEAM_MEMBERS.map((m) => m.name);
    const expected = [
      'JesúsC', 'JesúsG', 'Rafael', 'Xavier',
      'SebasH', 'SebasM', 'Sianko', 'Eduardo',
      'Matías', 'Javiera', 'David',
    ];
    expect(names).toEqual(expected);
  });
});
