/**
 * Toast Notification Component — Shows temporary messages for errors, warnings, and success.
 */

export type ToastType = 'error' | 'warning' | 'success' | 'info';

export interface ToastOptions {
  message: string;
  type?: ToastType;
  duration?: number;
  actionLabel?: string;
  actionCallback?: () => void;
}

const TOAST_ICONS: Record<ToastType, string> = {
  error: 'fa-circle-exclamation',
  warning: 'fa-triangle-exclamation',
  success: 'fa-circle-check',
  info: 'fa-circle-info',
};

/** Default duration per type (ms). */
export const TOAST_DURATIONS: Record<ToastType, number> = {
  error: 6000,
  warning: 5000,
  success: 3000,
  info: 4000,
};

let container: HTMLElement | null = null;

function ensureContainer(): HTMLElement {
  if (container && document.body.contains(container)) return container;
  container = document.createElement('div');
  container.className = 'toast-container';
  container.setAttribute('aria-live', 'polite');
  container.setAttribute('role', 'status');
  document.body.appendChild(container);
  return container;
}

export function showToast(options: ToastOptions): void {
  const type = options.type || 'info';
  const duration = options.duration ?? TOAST_DURATIONS[type];
  const parent = ensureContainer();

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.setAttribute('role', 'alert');

  let html = `
    <i class="fas ${TOAST_ICONS[type]} toast__icon"></i>
    <span class="toast__message">${escapeHtml(options.message)}</span>
  `;

  if (options.actionLabel && options.actionCallback) {
    html += `<button class="toast__action">${escapeHtml(options.actionLabel)}</button>`;
  }

  html += `<button class="toast__close" aria-label="Dismiss"><i class="fas fa-xmark"></i></button>`;

  toast.innerHTML = html;

  // Wire close button
  toast.querySelector('.toast__close')?.addEventListener('click', () => removeToast(toast));

  // Wire action button
  if (options.actionCallback) {
    toast.querySelector('.toast__action')?.addEventListener('click', () => {
      options.actionCallback!();
      removeToast(toast);
    });
  }

  parent.appendChild(toast);

  // Auto-dismiss
  if (duration > 0) {
    setTimeout(() => removeToast(toast), duration);
  }
}

function removeToast(toast: HTMLElement): void {
  toast.classList.add('toast--exiting');
  setTimeout(() => toast.remove(), 200);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
