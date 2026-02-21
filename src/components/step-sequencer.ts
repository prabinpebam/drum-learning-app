/**
 * Step Sequencer Component — Visual grid for displaying drum patterns.
 * Shows pattern steps with hit indicators, playback cursor, and accuracy overlay.
 */

export interface SequencerStep {
  active: boolean;
  hand?: 'R' | 'L';
  accent?: boolean;
  grace?: boolean;
  flam?: boolean;
  buzz?: boolean;
}

export interface SequencerConfig {
  subdivision: number;       // 8, 12, 16, or 24
  beatsPerBar: number;       // usually 4
  steps: SequencerStep[];
  showAccuracy?: boolean;
}

export type StepAccuracy = 'perfect' | 'great' | 'good' | 'off' | 'miss' | null;

/**
 * Calculate the group size for visual beat grouping.
 */
export function getGroupSize(subdivision: number): number {
  switch (subdivision) {
    case 8:  return 2;  // groups of 2
    case 12: return 3;  // triplet groups
    case 16: return 4;  // groups of 4
    case 24: return 6;  // groups of 6
    default: return 4;
  }
}

/**
 * Render the step sequencer HTML into a container.
 */
export function renderSequencer(
  container: HTMLElement,
  config: SequencerConfig,
): void {
  const { subdivision, beatsPerBar, steps } = config;
  const groupSize = getGroupSize(subdivision);
  const totalSteps = steps.length || subdivision * beatsPerBar;

  container.innerHTML = '';
  container.className = 'sequencer';

  // Grid container
  const grid = document.createElement('div');
  grid.className = 'sequencer__grid';
  grid.setAttribute('role', 'grid');
  grid.setAttribute('aria-label', 'Step sequencer pattern');

  // Beat numbers header
  const header = document.createElement('div');
  header.className = 'sequencer__header';
  for (let beat = 0; beat < beatsPerBar; beat++) {
    const beatLabel = document.createElement('span');
    beatLabel.className = 'sequencer__beat-label';
    beatLabel.textContent = String(beat + 1);
    beatLabel.style.gridColumn = `${beat * groupSize + 1} / span ${groupSize}`;
    header.appendChild(beatLabel);
  }
  grid.appendChild(header);

  // Steps row
  const row = document.createElement('div');
  row.className = 'sequencer__row';

  for (let i = 0; i < totalSteps; i++) {
    const step = steps[i] || { active: false };
    const cell = document.createElement('div');

    cell.className = 'sequencer__step';
    cell.dataset.stepIndex = String(i);

    if (step.active) {
      cell.classList.add('sequencer__step--active');

      if (step.accent) cell.classList.add('sequencer__step--accent');
      if (step.flam) cell.classList.add('sequencer__step--flam');
      if (step.buzz) cell.classList.add('sequencer__step--buzz');
      if (step.grace) cell.classList.add('sequencer__step--grace');

      // Hand indicator
      if (step.hand) {
        const handLabel = document.createElement('span');
        handLabel.className = 'sequencer__hand';
        handLabel.textContent = step.hand;
        cell.appendChild(handLabel);
      }
    }

    // Group separator
    if (i > 0 && i % groupSize === 0) {
      cell.classList.add('sequencer__step--group-start');
    }

    // Accuracy overlay slot
    const accuracySlot = document.createElement('div');
    accuracySlot.className = 'sequencer__accuracy';
    accuracySlot.dataset.accuracy = '';
    cell.appendChild(accuracySlot);

    row.appendChild(cell);
  }

  grid.appendChild(row);

  // Sticking row (R/L indicators below)
  const stickingRow = document.createElement('div');
  stickingRow.className = 'sequencer__sticking-row';
  for (let i = 0; i < totalSteps; i++) {
    const step = steps[i] || { active: false };
    const label = document.createElement('span');
    label.className = 'sequencer__sticking';
    label.textContent = step.active && step.hand ? step.hand : '';
    stickingRow.appendChild(label);
  }
  grid.appendChild(stickingRow);

  container.appendChild(grid);

  // Cursor element (for playback)
  const cursor = document.createElement('div');
  cursor.className = 'sequencer__cursor';
  cursor.id = 'sequencer-cursor';
  cursor.style.display = 'none';
  container.appendChild(cursor);
}

/**
 * Update the playback cursor position.
 */
export function updateCursor(container: HTMLElement, stepIndex: number): void {
  const cursor = container.querySelector('.sequencer__cursor') as HTMLElement;
  const steps = container.querySelectorAll('.sequencer__step');
  if (!cursor || !steps.length) return;

  const targetStep = steps[stepIndex] as HTMLElement;
  if (!targetStep) return;

  cursor.style.display = 'block';
  cursor.style.left = `${targetStep.offsetLeft}px`;
  cursor.style.width = `${targetStep.offsetWidth}px`;
}

/**
 * Hide the playback cursor.
 */
export function hideCursor(container: HTMLElement): void {
  const cursor = container.querySelector('.sequencer__cursor') as HTMLElement;
  if (cursor) cursor.style.display = 'none';
}

/**
 * Set accuracy indicator on a specific step.
 */
export function setStepAccuracy(
  container: HTMLElement,
  stepIndex: number,
  accuracy: StepAccuracy,
): void {
  const step = container.querySelector(
    `.sequencer__step[data-step-index="${stepIndex}"]`
  );
  if (!step) return;

  const accuracyEl = step.querySelector('.sequencer__accuracy') as HTMLElement;
  if (!accuracyEl) return;

  accuracyEl.dataset.accuracy = accuracy || '';
  if (accuracy) {
    accuracyEl.classList.add(`sequencer__accuracy--${accuracy}`);
  }
}

/**
 * Clear all accuracy indicators.
 */
export function clearAccuracy(container: HTMLElement): void {
  container.querySelectorAll('.sequencer__accuracy').forEach((el) => {
    (el as HTMLElement).dataset.accuracy = '';
    el.className = 'sequencer__accuracy';
  });
}
