/**
 * Rudiments Page — Browse, filter, and select rudiments for practice.
 */

import rudimentsData from '../data/rudiments.json';
import { renderSequencer, type SequencerStep } from '../components/step-sequencer';

interface Rudiment {
  id: string;
  name: string;
  category: string;
  number: number;
  difficulty: number;
  description: string;
  sticking: string;
  pattern: {
    timeSignature: number[];
    subdivision: number;
    steps: Array<Array<{ hand: string; accent: boolean; grace: boolean; flam: boolean; buzz: boolean }>>;
  };
  tempo: { startBpm: number; targetBpm: number };
}

const rudiments: Rudiment[] = rudimentsData as Rudiment[];

let currentFilter: { category: string; difficulty: number; search: string } = {
  category: 'all',
  difficulty: 0,
  search: '',
};

let selectedRudiment: Rudiment | null = null;

export function renderRudimentsPage(container: HTMLElement): void {
  container.innerHTML = `
    <div class="rudiments" data-testid="page-rudiments">
      <!-- Filters -->
      <div class="rudiments__filters">
        <div class="rudiments__search-wrap">
          <i class="fas fa-search rudiments__search-icon"></i>
          <input id="rudiment-search" class="input rudiments__search" type="text"
            placeholder="Search rudiments..." />
        </div>
        <div class="rudiments__filter-group">
          <select id="rudiment-category" class="input rudiments__filter-select">
            <option value="all">All Categories</option>
            <option value="roll">Rolls</option>
            <option value="diddle">Diddles</option>
            <option value="flam">Flams</option>
            <option value="drag">Drags</option>
          </select>
          <select id="rudiment-difficulty" class="input rudiments__filter-select">
            <option value="0">All Levels</option>
            <option value="1">Beginner</option>
            <option value="2">Intermediate</option>
            <option value="3">Advanced</option>
          </select>
        </div>
      </div>

      <!-- Two-panel layout: grid + detail -->
      <div class="rudiments__layout">
        <div class="rudiments__grid" id="rudiments-grid"></div>
        <div class="rudiments__detail" id="rudiment-detail">
          <div class="rudiments__detail-empty">
            <i class="fas fa-drum"></i>
            <p>Select a rudiment to see its pattern</p>
          </div>
        </div>
      </div>
    </div>
  `;

  renderGrid();
  setupFilters();
}

function getFilteredRudiments(): Rudiment[] {
  return rudiments.filter((r) => {
    if (currentFilter.category !== 'all' && r.category !== currentFilter.category) return false;
    if (currentFilter.difficulty > 0 && r.difficulty !== currentFilter.difficulty) return false;
    if (currentFilter.search) {
      const q = currentFilter.search.toLowerCase();
      return r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q);
    }
    return true;
  });
}

function renderGrid(): void {
  const grid = document.getElementById('rudiments-grid');
  if (!grid) return;

  const filtered = getFilteredRudiments();

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="rudiments__empty">
        <p>No rudiments match your filters.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered
    .map(
      (r) => `
    <button class="rudiments__card ${selectedRudiment?.id === r.id ? 'rudiments__card--selected' : ''}"
      data-rudiment-id="${r.id}">
      <span class="rudiments__card-number">#${r.number}</span>
      <span class="rudiments__card-name">${r.name}</span>
      <span class="rudiments__card-meta">
        <span class="rudiments__card-category">${r.category}</span>
        <span class="rudiments__card-difficulty">${'●'.repeat(r.difficulty)}${'○'.repeat(3 - r.difficulty)}</span>
      </span>
    </button>
  `
    )
    .join('');

  // Click handlers
  grid.querySelectorAll('.rudiments__card').forEach((card) => {
    card.addEventListener('click', () => {
      const id = (card as HTMLElement).dataset.rudimentId;
      const rudiment = rudiments.find((r) => r.id === id);
      if (rudiment) selectRudiment(rudiment);
    });
  });
}

function selectRudiment(rudiment: Rudiment): void {
  selectedRudiment = rudiment;
  renderGrid(); // update selected state
  renderDetail(rudiment);
}

function renderDetail(rudiment: Rudiment): void {
  const detail = document.getElementById('rudiment-detail');
  if (!detail) return;

  const difficultyLabel = ['', 'Beginner', 'Intermediate', 'Advanced'][rudiment.difficulty];

  detail.innerHTML = `
    <div class="rudiments__detail-content">
      <div class="rudiments__detail-header">
        <h2 class="rudiments__detail-title">
          <span class="rudiments__detail-number">#${rudiment.number}</span>
          ${rudiment.name}
        </h2>
        <span class="rudiments__detail-category rudiments__detail-category--${rudiment.category}">
          ${rudiment.category}
        </span>
      </div>
      <p class="rudiments__detail-description">${rudiment.description}</p>
      <div class="rudiments__detail-meta">
        <span>Difficulty: ${difficultyLabel}</span>
        <span>Sticking: <code>${rudiment.sticking}</code></span>
        <span>BPM: ${rudiment.tempo.startBpm}–${rudiment.tempo.targetBpm}</span>
      </div>
      <div class="rudiments__detail-pattern" id="rudiment-sequencer"></div>
      <div class="rudiments__detail-actions">
        <button class="btn btn--primary" id="start-practice-btn">
          <i class="fas fa-play"></i> Practice
        </button>
      </div>
    </div>
  `;

  // Render step sequencer
  const seqContainer = document.getElementById('rudiment-sequencer');
  if (seqContainer) {
    const steps: SequencerStep[] = rudiment.pattern.steps.map((stepNotes) => {
      if (stepNotes.length === 0) return { active: false };
      const mainNote = stepNotes.find((n) => !n.grace) || stepNotes[0];
      return {
        active: true,
        hand: mainNote.hand as 'R' | 'L',
        accent: mainNote.accent,
        flam: mainNote.flam,
        buzz: mainNote.buzz,
        grace: mainNote.grace,
      };
    });

    renderSequencer(seqContainer, {
      subdivision: rudiment.pattern.subdivision,
      beatsPerBar: rudiment.pattern.timeSignature[0],
      steps,
    });
  }

  // Practice button
  document.getElementById('start-practice-btn')?.addEventListener('click', () => {
    // Navigate to practice view (will be implemented with hash routing)
    window.location.hash = `practice/${rudiment.id}`;
  });
}

function setupFilters(): void {
  document.getElementById('rudiment-search')?.addEventListener('input', (e) => {
    currentFilter.search = (e.target as HTMLInputElement).value;
    renderGrid();
  });

  document.getElementById('rudiment-category')?.addEventListener('change', (e) => {
    currentFilter.category = (e.target as HTMLSelectElement).value;
    renderGrid();
  });

  document.getElementById('rudiment-difficulty')?.addEventListener('change', (e) => {
    currentFilter.difficulty = parseInt((e.target as HTMLSelectElement).value, 10);
    renderGrid();
  });
}
