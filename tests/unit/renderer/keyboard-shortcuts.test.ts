import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  KeyboardShortcutManager,
  formatShortcutKey,
  type ShortcutDefinition,
} from '../../../src/services/keyboard-shortcuts';

/**
 * Helper to create a mock KeyboardEvent-like object for testing handleKeyDown.
 * Real KeyboardEvent constructor requires a DOM environment, so we use a plain object.
 */
function mockKeyEvent(opts: {
  key: string;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  target?: { tagName: string };
}): KeyboardEvent {
  let defaultPrevented = false;
  return {
    key: opts.key,
    ctrlKey: opts.ctrlKey ?? false,
    shiftKey: opts.shiftKey ?? false,
    target: opts.target ?? { tagName: 'DIV' },
    preventDefault: () => { defaultPrevented = true; },
    get defaultPrevented() { return defaultPrevented; },
  } as unknown as KeyboardEvent;
}

describe('KeyboardShortcutManager', () => {
  let manager: KeyboardShortcutManager;

  beforeEach(() => {
    manager = new KeyboardShortcutManager();
  });

  describe('register()', () => {
    it('should add a shortcut', () => {
      const action = vi.fn();
      manager.register({ key: '1', description: 'Go to Dashboard', action });
      expect(manager.getShortcuts()).toHaveLength(1);
    });

    it('should add multiple shortcuts', () => {
      manager.register({ key: '1', description: 'First', action: vi.fn() });
      manager.register({ key: '2', description: 'Second', action: vi.fn() });
      manager.register({ key: '3', description: 'Third', action: vi.fn() });
      expect(manager.getShortcuts()).toHaveLength(3);
    });
  });

  describe('getShortcuts()', () => {
    it('should return registered shortcuts', () => {
      const action = vi.fn();
      manager.register({ key: 'a', description: 'Test A', action });
      const shortcuts = manager.getShortcuts();
      expect(shortcuts).toHaveLength(1);
      expect(shortcuts[0].key).toBe('a');
      expect(shortcuts[0].description).toBe('Test A');
    });

    it('should return a copy of shortcuts array', () => {
      manager.register({ key: '1', description: 'Test', action: vi.fn() });
      const shortcuts = manager.getShortcuts();
      shortcuts.push({ key: 'x', description: 'Extra', action: vi.fn() });
      expect(manager.getShortcuts()).toHaveLength(1);
    });
  });

  describe('unregisterAll()', () => {
    it('should clear all shortcuts', () => {
      manager.register({ key: '1', description: 'First', action: vi.fn() });
      manager.register({ key: '2', description: 'Second', action: vi.fn() });
      expect(manager.getShortcuts()).toHaveLength(2);

      manager.unregisterAll();
      expect(manager.getShortcuts()).toHaveLength(0);
    });
  });

  describe('setEnabled()', () => {
    it('should prevent shortcut actions when disabled', () => {
      const action = vi.fn();
      manager.register({ key: '1', description: 'Go to Dashboard', action });
      manager.setEnabled(false);

      manager.handleKeyDown(mockKeyEvent({ key: '1' }));

      expect(action).not.toHaveBeenCalled();
    });

    it('should allow shortcut actions when re-enabled', () => {
      const action = vi.fn();
      manager.register({ key: '1', description: 'Go to Dashboard', action });
      manager.setEnabled(false);
      manager.setEnabled(true);

      manager.handleKeyDown(mockKeyEvent({ key: '1' }));

      expect(action).toHaveBeenCalledTimes(1);
    });
  });

  describe('handleKeyDown', () => {
    it('should execute action for a matching key', () => {
      const action = vi.fn();
      manager.register({ key: '1', description: 'Go to Dashboard', action });

      manager.handleKeyDown(mockKeyEvent({ key: '1' }));

      expect(action).toHaveBeenCalledTimes(1);
    });

    it('should not execute action for a non-matching key', () => {
      const action = vi.fn();
      manager.register({ key: '1', description: 'Go to Dashboard', action });

      manager.handleKeyDown(mockKeyEvent({ key: '2' }));

      expect(action).not.toHaveBeenCalled();
    });

    it('should match shift modifier', () => {
      const action = vi.fn();
      manager.register({ key: '?', shift: true, description: 'Help', action });

      // Without shift - should not match
      manager.handleKeyDown(mockKeyEvent({ key: '?', shiftKey: false }));
      expect(action).not.toHaveBeenCalled();

      // With shift - should match
      manager.handleKeyDown(mockKeyEvent({ key: '?', shiftKey: true }));
      expect(action).toHaveBeenCalledTimes(1);
    });

    it('should match ctrl modifier', () => {
      const action = vi.fn();
      manager.register({ key: ',', ctrl: true, description: 'Settings', action });

      // Without ctrl - should not match
      manager.handleKeyDown(mockKeyEvent({ key: ',', ctrlKey: false }));
      expect(action).not.toHaveBeenCalled();

      // With ctrl - should match
      manager.handleKeyDown(mockKeyEvent({ key: ',', ctrlKey: true }));
      expect(action).toHaveBeenCalledTimes(1);
    });

    it('should not fire when ctrl is pressed but not required', () => {
      const action = vi.fn();
      manager.register({ key: '1', description: 'Dashboard', action });

      manager.handleKeyDown(mockKeyEvent({ key: '1', ctrlKey: true }));

      expect(action).not.toHaveBeenCalled();
    });

    it('should ignore shortcuts when focus is in an input element', () => {
      const action = vi.fn();
      manager.register({ key: '1', description: 'Dashboard', action });

      manager.handleKeyDown(mockKeyEvent({
        key: '1',
        target: { tagName: 'INPUT' },
      }));

      expect(action).not.toHaveBeenCalled();
    });

    it('should ignore shortcuts when focus is in a textarea element', () => {
      const action = vi.fn();
      manager.register({ key: '1', description: 'Dashboard', action });

      manager.handleKeyDown(mockKeyEvent({
        key: '1',
        target: { tagName: 'TEXTAREA' },
      }));

      expect(action).not.toHaveBeenCalled();
    });

    it('should ignore shortcuts when focus is in a select element', () => {
      const action = vi.fn();
      manager.register({ key: '1', description: 'Dashboard', action });

      manager.handleKeyDown(mockKeyEvent({
        key: '1',
        target: { tagName: 'SELECT' },
      }));

      expect(action).not.toHaveBeenCalled();
    });

    it('should call preventDefault for matched shortcuts', () => {
      const action = vi.fn();
      manager.register({ key: '1', description: 'Dashboard', action });

      const event = mockKeyEvent({ key: '1' });
      manager.handleKeyDown(event);

      expect(event.defaultPrevented).toBe(true);
    });
  });
});

describe('formatShortcutKey()', () => {
  it('should format a simple key', () => {
    const shortcut: ShortcutDefinition = { key: '1', description: 'Test', action: vi.fn() };
    expect(formatShortcutKey(shortcut)).toBe('1');
  });

  it('should format shift + key', () => {
    const shortcut: ShortcutDefinition = { key: '?', shift: true, description: 'Help', action: vi.fn() };
    expect(formatShortcutKey(shortcut)).toBe('Shift + ?');
  });

  it('should format ctrl + key', () => {
    const shortcut: ShortcutDefinition = { key: ',', ctrl: true, description: 'Settings', action: vi.fn() };
    expect(formatShortcutKey(shortcut)).toBe('Ctrl + ,');
  });

  it('should format ctrl + shift + key', () => {
    const shortcut: ShortcutDefinition = { key: 'p', ctrl: true, shift: true, description: 'Test', action: vi.fn() };
    expect(formatShortcutKey(shortcut)).toBe('Ctrl + Shift + p');
  });

  it('should handle space key', () => {
    const shortcut: ShortcutDefinition = { key: ' ', description: 'Play/Pause', action: vi.fn() };
    expect(formatShortcutKey(shortcut)).toBe(' ');
  });
});
