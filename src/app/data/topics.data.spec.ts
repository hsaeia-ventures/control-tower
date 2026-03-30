import { DEFAULT_TOPICS, DEFAULT_TOPICS_MAP } from './topics.data';

describe('Topics Data', () => {
  it('should have exactly 5 default topics', () => {
    expect(DEFAULT_TOPICS).toHaveLength(5);
  });

  it('should have unique IDs for all topics', () => {
    const ids = DEFAULT_TOPICS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('should contain the expected topic names', () => {
    const names = DEFAULT_TOPICS.map((t) => t.name);
    expect(names).toEqual([
      'Gestión de errores',
      'Defectos Diferidos',
      'Defectos Integrales',
      'Defectos UAT',
      'Defectos F&F',
    ]);
  });

  it('every topic should have an icon and color', () => {
    for (const topic of DEFAULT_TOPICS) {
      expect(topic.icon).toBeTruthy();
      expect(topic.color).toBeTruthy();
    }
  });

  it('every topic should have a description', () => {
    for (const topic of DEFAULT_TOPICS) {
      expect(topic.description).toBeTruthy();
    }
  });

  it('should have a DEFAULT_TOPICS_MAP with all topics accessible by id', () => {
    expect(DEFAULT_TOPICS_MAP.size).toBe(5);
    expect(DEFAULT_TOPICS_MAP.get('gestion-errores')?.name).toBe('Gestión de errores');
    expect(DEFAULT_TOPICS_MAP.get('defectos-uat')?.icon).toBe('shield');
    expect(DEFAULT_TOPICS_MAP.get('defectos-ff')?.name).toBe('Defectos F&F');
  });
});
