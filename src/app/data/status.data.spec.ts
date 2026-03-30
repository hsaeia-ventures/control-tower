import { STATUS_CONFIG, PRIORITY_CONFIG } from './status.data';
import { TASK_STATUSES, PRIORITIES } from '../models';

describe('Status Config', () => {
  it('should have a config entry for every TaskStatus', () => {
    for (const status of TASK_STATUSES) {
      expect(STATUS_CONFIG[status]).toBeDefined();
      expect(STATUS_CONFIG[status].label).toBeTruthy();
      expect(STATUS_CONFIG[status].dotColor).toBeTruthy();
      expect(STATUS_CONFIG[status].icon).toBeTruthy();
    }
  });

  it('should map correct labels', () => {
    expect(STATUS_CONFIG['todo'].label).toBe('To Do');
    expect(STATUS_CONFIG['in-progress'].label).toBe('In Progress');
    expect(STATUS_CONFIG['in-review'].label).toBe('In Review');
    expect(STATUS_CONFIG['blocked'].label).toBe('Blocked');
    expect(STATUS_CONFIG['done'].label).toBe('Done');
  });

  it('should use amber for in-progress dot', () => {
    expect(STATUS_CONFIG['in-progress'].dotColor).toBe('#ffb784');
  });

  it('should use red for blocked dot', () => {
    expect(STATUS_CONFIG['blocked'].dotColor).toBe('#ef4444');
  });

  it('should use green for done dot', () => {
    expect(STATUS_CONFIG['done'].dotColor).toBe('#86efac');
  });
});

describe('Priority Config', () => {
  it('should have a config entry for every Priority', () => {
    for (const priority of PRIORITIES) {
      expect(PRIORITY_CONFIG[priority]).toBeDefined();
      expect(PRIORITY_CONFIG[priority].label).toBeTruthy();
      expect(PRIORITY_CONFIG[priority].icon).toBeTruthy();
    }
  });

  it('should map correct labels', () => {
    expect(PRIORITY_CONFIG['high'].label).toBe('High');
    expect(PRIORITY_CONFIG['medium'].label).toBe('Medium');
    expect(PRIORITY_CONFIG['low'].label).toBe('Low');
  });
});
