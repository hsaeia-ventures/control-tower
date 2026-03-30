import { Topic } from '../models';

/**
 * Default topics that are pre-loaded when the database is empty.
 * These match the initial requirements for the project.
 */
export const DEFAULT_TOPICS: readonly Topic[] = [
  {
    id: 'gestion-errores',
    name: 'Gestión de errores',
    description: 'Seguimiento y resolución de errores del sistema',
    icon: 'bug_report',
    color: '#ef4444',
  },
  {
    id: 'defectos-diferidos',
    name: 'Defectos Diferidos',
    description: 'Defectos pospuestos para resolución futura',
    icon: 'schedule',
    color: '#ffb784',
  },
  {
    id: 'defectos-integrales',
    name: 'Defectos Integrales',
    description: 'Defectos detectados en pruebas integrales',
    icon: 'warning',
    color: '#f59e0b',
  },
  {
    id: 'defectos-uat',
    name: 'Defectos UAT',
    description: 'Defectos encontrados en pruebas de aceptación de usuario',
    icon: 'shield',
    color: '#3b82f6',
  },
  {
    id: 'defectos-ff',
    name: 'Defectos F&F',
    description: 'Defectos de fase final (Fix & Finish)',
    icon: 'bolt',
    color: '#a78bfa',
  },
] as const;

/** Quick lookup map: topic id → Topic */
export const DEFAULT_TOPICS_MAP: ReadonlyMap<string, Topic> = new Map(
  DEFAULT_TOPICS.map((t) => [t.id, t]),
);
