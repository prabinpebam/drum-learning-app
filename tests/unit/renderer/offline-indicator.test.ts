import { describe, it, expect } from 'vitest';

/**
 * Offline Indicator — Unit tests for online/offline page classification.
 */

/** Pages that require internet connectivity. */
const ONLINE_REQUIRED_PAGES = new Set(['lessons', 'videos']);

/** Returns true if the page requires internet connectivity. */
function requiresOnline(pageId: string): boolean {
  return ONLINE_REQUIRED_PAGES.has(pageId);
}

describe('Offline Indicator', () => {
  it('lessons page requires online', () => {
    expect(requiresOnline('lessons')).toBe(true);
  });

  it('videos page requires online', () => {
    expect(requiresOnline('videos')).toBe(true);
  });

  it('dashboard does not require online', () => {
    expect(requiresOnline('dashboard')).toBe(false);
  });

  it('rudiments does not require online', () => {
    expect(requiresOnline('rudiments')).toBe(false);
  });

  it('free-play does not require online', () => {
    expect(requiresOnline('free-play')).toBe(false);
  });

  it('progress does not require online', () => {
    expect(requiresOnline('progress')).toBe(false);
  });

  it('midi-setup does not require online', () => {
    expect(requiresOnline('midi-setup')).toBe(false);
  });

  it('settings does not require online', () => {
    expect(requiresOnline('settings')).toBe(false);
  });
});
