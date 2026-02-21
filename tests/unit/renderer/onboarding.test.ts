import { describe, it, expect } from 'vitest';
import {
  validateOnboardingStep,
  type OnboardingData,
} from '../../../src/pages/onboarding';

describe('Onboarding Validation', () => {
  describe('validateOnboardingStep', () => {
    const emptyData: OnboardingData = {
      experienceLevel: null,
      goals: [],
    };

    // Step 0: Welcome — always valid
    it('should validate step 0 (welcome) as always valid', () => {
      expect(validateOnboardingStep(0, emptyData)).toBe(true);
    });

    it('should validate step 0 regardless of data', () => {
      expect(
        validateOnboardingStep(0, {
          experienceLevel: 'beginner',
          goals: ['Learn rudiments'],
        }),
      ).toBe(true);
    });

    // Step 1: Experience level — must be set
    it('should invalidate step 1 when experienceLevel is null', () => {
      expect(validateOnboardingStep(1, emptyData)).toBe(false);
    });

    it('should invalidate step 1 when experienceLevel is empty string', () => {
      expect(
        validateOnboardingStep(1, { experienceLevel: '', goals: [] }),
      ).toBe(false);
    });

    it('should validate step 1 when experienceLevel is "beginner"', () => {
      expect(
        validateOnboardingStep(1, { experienceLevel: 'beginner', goals: [] }),
      ).toBe(true);
    });

    it('should validate step 1 when experienceLevel is "some-experience"', () => {
      expect(
        validateOnboardingStep(1, {
          experienceLevel: 'some-experience',
          goals: [],
        }),
      ).toBe(true);
    });

    it('should validate step 1 when experienceLevel is "returning"', () => {
      expect(
        validateOnboardingStep(1, { experienceLevel: 'returning', goals: [] }),
      ).toBe(true);
    });

    // Step 2: Goals — at least one selected
    it('should invalidate step 2 when no goals selected', () => {
      expect(
        validateOnboardingStep(2, { experienceLevel: 'beginner', goals: [] }),
      ).toBe(false);
    });

    it('should validate step 2 when at least one goal selected', () => {
      expect(
        validateOnboardingStep(2, {
          experienceLevel: 'beginner',
          goals: ['Learn rudiments'],
        }),
      ).toBe(true);
    });

    it('should validate step 2 when multiple goals selected', () => {
      expect(
        validateOnboardingStep(2, {
          experienceLevel: 'beginner',
          goals: ['Learn rudiments', 'Improve timing', 'Get lesson plans'],
        }),
      ).toBe(true);
    });

    // Step 3: MIDI setup — always valid (optional)
    it('should validate step 3 (MIDI) as always valid', () => {
      expect(validateOnboardingStep(3, emptyData)).toBe(true);
    });

    // Step 4: Complete — always valid
    it('should validate step 4 (complete) as always valid', () => {
      expect(validateOnboardingStep(4, emptyData)).toBe(true);
    });

    // Out-of-range steps
    it('should return false for unknown step numbers', () => {
      expect(validateOnboardingStep(5, emptyData)).toBe(false);
      expect(validateOnboardingStep(-1, emptyData)).toBe(false);
    });
  });
});
