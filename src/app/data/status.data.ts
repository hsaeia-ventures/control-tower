import { TaskStatus, Priority } from '../models';

/** Display configuration for each task status. */
export interface StatusConfig {
  readonly label: string;
  readonly dotColor: string;
  readonly bgColor: string;
  readonly textColor: string;
  readonly icon: string;
}

/** Maps each TaskStatus to its visual configuration. */
export const STATUS_CONFIG: Record<TaskStatus, StatusConfig> = {
  todo: {
    label: 'To Do',
    dotColor: '#8f909e',
    bgColor: 'rgba(143,144,158,0.1)',
    textColor: '#c5c5d4',
    icon: 'radio_button_unchecked',
  },
  'in-progress': {
    label: 'In Progress',
    dotColor: '#ffb784',
    bgColor: 'rgba(255,183,132,0.1)',
    textColor: '#ffb784',
    icon: 'pending',
  },
  'in-review': {
    label: 'In Review',
    dotColor: '#bac3ff',
    bgColor: 'rgba(186,195,255,0.1)',
    textColor: '#bac3ff',
    icon: 'visibility',
  },
  blocked: {
    label: 'Blocked',
    dotColor: '#ef4444',
    bgColor: 'rgba(239,68,68,0.1)',
    textColor: '#ffb4ab',
    icon: 'block',
  },
  done: {
    label: 'Done',
    dotColor: '#86efac',
    bgColor: 'rgba(134,239,172,0.1)',
    textColor: '#86efac',
    icon: 'check_circle',
  },
};

/** Display configuration for each priority level. */
export interface PriorityConfig {
  readonly label: string;
  readonly textColor: string;
  readonly bgColor: string;
  readonly icon: string;
}

/** Maps each Priority to its visual configuration. */
export const PRIORITY_CONFIG: Record<Priority, PriorityConfig> = {
  high: {
    label: 'High',
    textColor: '#ffb4ab',
    bgColor: 'rgba(239,68,68,0.1)',
    icon: 'keyboard_double_arrow_up',
  },
  medium: {
    label: 'Medium',
    textColor: '#ffb784',
    bgColor: 'rgba(255,183,132,0.1)',
    icon: 'drag_handle',
  },
  low: {
    label: 'Low',
    textColor: '#a9bad3',
    bgColor: 'rgba(58,74,95,0.2)',
    icon: 'keyboard_double_arrow_down',
  },
};
