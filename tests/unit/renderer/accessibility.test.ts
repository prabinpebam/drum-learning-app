import { describe, it, expect } from 'vitest';

/**
 * Accessibility — Unit tests for ARIA attribute helpers.
 */

/** Generates aria-label for navigation items including keyboard shortcut. */
function getNavAriaLabel(label: string, shortcutKey?: string): string {
  if (shortcutKey) {
    return `${label} (press ${shortcutKey})`;
  }
  return label;
}

/** Returns the appropriate ARIA role for a page section. */
function getSectionRole(type: 'stats' | 'form' | 'list' | 'navigation'): string {
  switch (type) {
    case 'stats': return 'status';
    case 'form': return 'form';
    case 'list': return 'list';
    case 'navigation': return 'navigation';
    default: return 'region';
  }
}

/** Generates a descriptive label for accuracy percentage. */
function getAccuracyAriaLabel(accuracy: number): string {
  if (accuracy >= 95) return `${accuracy}% accuracy - Perfect`;
  if (accuracy >= 80) return `${accuracy}% accuracy - Great`;
  if (accuracy >= 60) return `${accuracy}% accuracy - Good`;
  if (accuracy >= 40) return `${accuracy}% accuracy - Needs work`;
  return `${accuracy}% accuracy - Keep practicing`;
}

describe('Accessibility Helpers', () => {
  describe('getNavAriaLabel', () => {
    it('returns label without shortcut', () => {
      expect(getNavAriaLabel('Dashboard')).toBe('Dashboard');
    });

    it('returns label with shortcut key', () => {
      expect(getNavAriaLabel('Dashboard', '1')).toBe('Dashboard (press 1)');
    });

    it('returns label with complex shortcut', () => {
      expect(getNavAriaLabel('Settings', 'Ctrl+,')).toBe('Settings (press Ctrl+,)');
    });
  });

  describe('getSectionRole', () => {
    it('returns status for stats sections', () => {
      expect(getSectionRole('stats')).toBe('status');
    });

    it('returns form for form sections', () => {
      expect(getSectionRole('form')).toBe('form');
    });

    it('returns list for list sections', () => {
      expect(getSectionRole('list')).toBe('list');
    });

    it('returns navigation for nav sections', () => {
      expect(getSectionRole('navigation')).toBe('navigation');
    });
  });

  describe('getAccuracyAriaLabel', () => {
    it('labels perfect accuracy', () => {
      expect(getAccuracyAriaLabel(98)).toBe('98% accuracy - Perfect');
    });

    it('labels great accuracy', () => {
      expect(getAccuracyAriaLabel(85)).toBe('85% accuracy - Great');
    });

    it('labels good accuracy', () => {
      expect(getAccuracyAriaLabel(65)).toBe('65% accuracy - Good');
    });

    it('labels needs work accuracy', () => {
      expect(getAccuracyAriaLabel(45)).toBe('45% accuracy - Needs work');
    });

    it('labels low accuracy', () => {
      expect(getAccuracyAriaLabel(20)).toBe('20% accuracy - Keep practicing');
    });

    it('labels boundary at 95', () => {
      expect(getAccuracyAriaLabel(95)).toBe('95% accuracy - Perfect');
    });

    it('labels boundary at 80', () => {
      expect(getAccuracyAriaLabel(80)).toBe('80% accuracy - Great');
    });
  });
});
