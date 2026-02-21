import { describe, it, expect } from 'vitest';
import {
  getGroupSize,
  type SequencerStep,
} from '../../../src/components/step-sequencer';

describe('Step Sequencer', () => {
  describe('getGroupSize', () => {
    it('should return 2 for 8th note subdivision', () => {
      expect(getGroupSize(8)).toBe(2);
    });

    it('should return 3 for triplet subdivision', () => {
      expect(getGroupSize(12)).toBe(3);
    });

    it('should return 4 for 16th note subdivision', () => {
      expect(getGroupSize(16)).toBe(4);
    });

    it('should return 6 for 24th subdivision', () => {
      expect(getGroupSize(24)).toBe(6);
    });

    it('should default to 4 for unknown subdivision', () => {
      expect(getGroupSize(32)).toBe(4);
    });
  });

  describe('SequencerStep type', () => {
    it('should represent a rest (empty step)', () => {
      const step: SequencerStep = { active: false };
      expect(step.active).toBe(false);
      expect(step.hand).toBeUndefined();
    });

    it('should represent a normal right-hand hit', () => {
      const step: SequencerStep = { active: true, hand: 'R', accent: false };
      expect(step.active).toBe(true);
      expect(step.hand).toBe('R');
    });

    it('should represent an accented hit', () => {
      const step: SequencerStep = { active: true, hand: 'R', accent: true };
      expect(step.accent).toBe(true);
    });

    it('should represent a flam', () => {
      const step: SequencerStep = { active: true, hand: 'R', flam: true };
      expect(step.flam).toBe(true);
    });

    it('should represent a buzz', () => {
      const step: SequencerStep = { active: true, hand: 'R', buzz: true };
      expect(step.buzz).toBe(true);
    });
  });

  describe('Pattern conversion', () => {
    it('should create single stroke roll pattern (RLRL...)', () => {
      const steps: SequencerStep[] = Array.from({ length: 16 }, (_, i) => ({
        active: true,
        hand: (i % 2 === 0 ? 'R' : 'L') as 'R' | 'L',
        accent: false,
      }));

      expect(steps).toHaveLength(16);
      expect(steps[0].hand).toBe('R');
      expect(steps[1].hand).toBe('L');
      expect(steps[14].hand).toBe('R');
      expect(steps[15].hand).toBe('L');
      steps.forEach((s) => expect(s.active).toBe(true));
    });

    it('should create paradiddle pattern (RLRR LRLL)', () => {
      const sticking = 'RLRRLLRL'.split('');
      const steps: SequencerStep[] = sticking.map((hand, i) => ({
        active: true,
        hand: hand as 'R' | 'L',
        accent: i === 0 || i === 4, // accent first note of each group
      }));

      expect(steps[0].hand).toBe('R');
      expect(steps[0].accent).toBe(true);
      expect(steps[1].hand).toBe('L');
      expect(steps[1].accent).toBe(false);
      expect(steps[2].hand).toBe('R');
      expect(steps[3].hand).toBe('R');
      expect(steps[4].hand).toBe('L');
      expect(steps[4].accent).toBe(true);
    });

    it('should handle rest steps', () => {
      const steps: SequencerStep[] = [
        { active: true, hand: 'R' },
        { active: false },
        { active: true, hand: 'L' },
        { active: false },
      ];

      expect(steps.filter((s) => s.active)).toHaveLength(2);
      expect(steps.filter((s) => !s.active)).toHaveLength(2);
    });
  });
});
