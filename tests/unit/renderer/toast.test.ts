import { describe, it, expect } from 'vitest';
import { TOAST_DURATIONS, type ToastType } from '../../../src/components/toast';

/**
 * Toast Notification — Unit tests for toast configuration.
 * DOM-dependent showToast is tested via e2e; these verify the pure config.
 */

describe('Toast Configuration', () => {
  it('defines durations for all toast types', () => {
    const types: ToastType[] = ['error', 'warning', 'success', 'info'];
    for (const type of types) {
      expect(TOAST_DURATIONS[type]).toBeGreaterThan(0);
    }
  });

  it('error duration is longer than success', () => {
    expect(TOAST_DURATIONS.error).toBeGreaterThan(TOAST_DURATIONS.success);
  });

  it('all durations are reasonable (1-10 seconds)', () => {
    for (const duration of Object.values(TOAST_DURATIONS)) {
      expect(duration).toBeGreaterThanOrEqual(1000);
      expect(duration).toBeLessThanOrEqual(10000);
    }
  });
});
