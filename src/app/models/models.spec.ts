import { ROLE_COLORS } from '../models';

describe('Model Types', () => {
  describe('ROLE_COLORS', () => {
    it('should map TL to indigo', () => {
      expect(ROLE_COLORS['TL']).toBe('#bac3ff');
    });

    it('should map Dev to amber', () => {
      expect(ROLE_COLORS['Dev']).toBe('#ffb784');
    });

    it('should map QA to mint green', () => {
      expect(ROLE_COLORS['QA']).toBe('#86efac');
    });

    it('should have exactly 3 role entries', () => {
      expect(Object.keys(ROLE_COLORS)).toHaveLength(3);
    });
  });
});
