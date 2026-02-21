/**
 * Empty State Illustrations — Inline SVGs using design token colors.
 * All illustrations use currentColor for theming compatibility.
 */

export function drumSvg(): string {
  return `<svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="40" cy="50" rx="30" ry="12" stroke="currentColor" stroke-width="2" opacity="0.3"/>
    <ellipse cx="40" cy="40" rx="30" ry="12" stroke="currentColor" stroke-width="2" opacity="0.5"/>
    <line x1="10" y1="40" x2="10" y2="50" stroke="currentColor" stroke-width="2" opacity="0.4"/>
    <line x1="70" y1="40" x2="70" y2="50" stroke="currentColor" stroke-width="2" opacity="0.4"/>
    <line x1="30" y1="20" x2="40" y2="35" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>
    <line x1="50" y1="20" x2="40" y2="35" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>
    <circle cx="28" cy="18" r="3" fill="currentColor" opacity="0.6"/>
    <circle cx="52" cy="18" r="3" fill="currentColor" opacity="0.6"/>
  </svg>`;
}

export function chartSvg(): string {
  return `<svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <line x1="15" y1="65" x2="65" y2="65" stroke="currentColor" stroke-width="2" opacity="0.3"/>
    <line x1="15" y1="15" x2="15" y2="65" stroke="currentColor" stroke-width="2" opacity="0.3"/>
    <rect x="22" y="45" width="8" height="20" rx="2" fill="currentColor" opacity="0.2"/>
    <rect x="36" y="35" width="8" height="30" rx="2" fill="currentColor" opacity="0.3"/>
    <rect x="50" y="25" width="8" height="40" rx="2" fill="currentColor" opacity="0.4"/>
    <polyline points="22,50 36,38 50,28 62,22" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.5" fill="none"/>
    <circle cx="62" cy="22" r="3" fill="currentColor" opacity="0.5"/>
  </svg>`;
}

export function videoSvg(): string {
  return `<svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="10" y="20" width="60" height="40" rx="4" stroke="currentColor" stroke-width="2" opacity="0.3"/>
    <polygon points="35,32 35,48 50,40" fill="currentColor" opacity="0.4"/>
    <line x1="10" y1="52" x2="70" y2="52" stroke="currentColor" stroke-width="1" opacity="0.2"/>
    <rect x="12" y="54" width="20" height="4" rx="1" fill="currentColor" opacity="0.15"/>
  </svg>`;
}

export function chatSvg(): string {
  return `<svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="10" y="15" width="45" height="30" rx="6" stroke="currentColor" stroke-width="2" opacity="0.3"/>
    <line x1="20" y1="27" x2="45" y2="27" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.2"/>
    <line x1="20" y1="33" x2="40" y2="33" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.2"/>
    <rect x="25" y="35" width="45" height="25" rx="6" stroke="currentColor" stroke-width="2" opacity="0.4"/>
    <line x1="35" y1="45" x2="60" y2="45" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.3"/>
    <line x1="35" y1="51" x2="55" y2="51" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.3"/>
    <polygon points="18,45 25,40 25,50" fill="currentColor" opacity="0.25"/>
  </svg>`;
}

export function midiSvg(): string {
  return `<svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="15" y="25" width="50" height="30" rx="6" stroke="currentColor" stroke-width="2" opacity="0.3"/>
    <circle cx="28" cy="40" r="3" stroke="currentColor" stroke-width="1.5" opacity="0.4"/>
    <circle cx="40" cy="40" r="3" stroke="currentColor" stroke-width="1.5" opacity="0.4"/>
    <circle cx="52" cy="40" r="3" stroke="currentColor" stroke-width="1.5" opacity="0.4"/>
    <circle cx="34" cy="33" r="2" stroke="currentColor" stroke-width="1.5" opacity="0.3"/>
    <circle cx="46" cy="33" r="2" stroke="currentColor" stroke-width="1.5" opacity="0.3"/>
    <path d="M40 60 L40 70" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.3"/>
    <path d="M35 70 L45 70" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.3"/>
  </svg>`;
}

/**
 * Render a standardized empty state block.
 */
export function renderEmptyState(options: {
  svg: string;
  title: string;
  description: string;
  actionLabel?: string;
  actionId?: string;
}): string {
  return `
    <div class="empty-state">
      <div class="empty-state__illustration">${options.svg}</div>
      <h3 class="empty-state__title">${options.title}</h3>
      <p class="empty-state__description">${options.description}</p>
      ${options.actionLabel && options.actionId
        ? `<button class="btn btn--primary empty-state__action" id="${options.actionId}">${options.actionLabel}</button>`
        : ''}
    </div>
  `;
}
