/**
 * Shortcuts Overlay — A modal overlay that shows all registered keyboard shortcuts.
 */

import { shortcutManager, formatShortcutKey } from '../services/keyboard-shortcuts';

const OVERLAY_ID = 'shortcuts-overlay';

export function toggleShortcutsOverlay(): void {
  const existing = document.getElementById(OVERLAY_ID);
  if (existing) {
    existing.remove();
    return;
  }

  const shortcuts = shortcutManager.getShortcuts();

  // Build overlay element
  const overlay = document.createElement('div');
  overlay.id = OVERLAY_ID;
  overlay.className = 'shortcuts-overlay';

  const card = document.createElement('div');
  card.className = 'shortcuts-overlay__card';

  // Title
  const title = document.createElement('div');
  title.className = 'shortcuts-overlay__title';
  title.innerHTML = '<i class="fas fa-keyboard"></i> Keyboard Shortcuts';
  card.appendChild(title);

  // Shortcuts list
  const list = document.createElement('div');
  list.className = 'shortcuts-overlay__list';

  for (const shortcut of shortcuts) {
    const item = document.createElement('div');
    item.className = 'shortcuts-overlay__item';

    const desc = document.createElement('span');
    desc.className = 'shortcuts-overlay__desc';
    desc.textContent = shortcut.description;

    const key = document.createElement('span');
    key.className = 'shortcuts-overlay__key';
    key.textContent = formatShortcutKey(shortcut);

    item.appendChild(desc);
    item.appendChild(key);
    list.appendChild(item);
  }

  card.appendChild(list);

  // Close hint
  const closeHint = document.createElement('div');
  closeHint.className = 'shortcuts-overlay__close-hint';
  closeHint.textContent = 'Press Escape or click outside to close';
  card.appendChild(closeHint);

  overlay.appendChild(card);
  document.body.appendChild(overlay);

  // Close on clicking outside the card (on the overlay backdrop)
  overlay.addEventListener('click', (e: MouseEvent) => {
    if (e.target === overlay) {
      overlay.remove();
    }
  });

  // Close on Escape
  const escHandler = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      overlay.remove();
      document.removeEventListener('keydown', escHandler);
    }
  };
  document.addEventListener('keydown', escHandler);
}
