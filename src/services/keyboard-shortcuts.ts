/**
 * Keyboard Shortcut Manager — Registers global keyboard listeners and executes actions.
 */

export interface ShortcutDefinition {
  key: string;          // e.g., ' ' (space), 'Escape', '1', '?'
  ctrl?: boolean;
  shift?: boolean;
  description: string;
  action: () => void;
}

/**
 * Format a shortcut definition into a human-readable key combo string.
 * Examples:
 *   { key: '1' }                -> "1"
 *   { key: '?', shift: true }   -> "Shift + ?"
 *   { key: ',', ctrl: true }    -> "Ctrl + ,"
 */
export function formatShortcutKey(shortcut: ShortcutDefinition): string {
  const parts: string[] = [];
  if (shortcut.ctrl) parts.push('Ctrl');
  if (shortcut.shift) parts.push('Shift');
  parts.push(shortcut.key);
  return parts.join(' + ');
}

export class KeyboardShortcutManager {
  private shortcuts: ShortcutDefinition[] = [];
  private enabled = true;
  private boundHandler: (e: KeyboardEvent) => void;

  constructor() {
    this.boundHandler = this.handleKeyDown.bind(this);
    if (typeof document !== 'undefined') {
      document.addEventListener('keydown', this.boundHandler);
    }
  }

  register(shortcut: ShortcutDefinition): void {
    this.shortcuts.push(shortcut);
  }

  unregisterAll(): void {
    this.shortcuts = [];
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  getShortcuts(): ShortcutDefinition[] {
    return [...this.shortcuts];
  }

  /**
   * Match and execute a keyboard event against registered shortcuts.
   * Exposed for testing; called internally via the keydown listener.
   */
  handleKeyDown(e: KeyboardEvent): void {
    if (!this.enabled) return;

    // Ignore shortcuts when focus is in an input, textarea, or select element
    const target = e.target as HTMLElement;
    if (target) {
      const tagName = target.tagName.toLowerCase();
      if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') {
        return;
      }
    }

    for (const shortcut of this.shortcuts) {
      const ctrlMatch = shortcut.ctrl ? e.ctrlKey : !e.ctrlKey;
      const shiftMatch = shortcut.shift ? e.shiftKey : !e.shiftKey;

      if (e.key === shortcut.key && ctrlMatch && shiftMatch) {
        e.preventDefault();
        shortcut.action();
        return;
      }
    }
  }
}

export const shortcutManager = new KeyboardShortcutManager();
