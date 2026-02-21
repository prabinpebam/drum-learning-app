/**
 * Onboarding Page — Multi-step wizard shown on first launch.
 */

export interface OnboardingData {
  experienceLevel: string | null;
  goals: string[];
}

/**
 * Validate whether a given onboarding step is complete enough to proceed.
 */
export function validateOnboardingStep(step: number, data: OnboardingData): boolean {
  switch (step) {
    case 0: // Welcome — always valid
      return true;
    case 1: // Experience level — must be selected
      return data.experienceLevel !== null && data.experienceLevel !== '';
    case 2: // Goals — at least one selected
      return data.goals.length > 0;
    case 3: // MIDI setup — optional, always valid
      return true;
    case 4: // Complete — always valid
      return true;
    default:
      return false;
  }
}

const TOTAL_STEPS = 5;

export function renderOnboarding(container: HTMLElement, onComplete: () => void): void {
  let currentStep = 0;
  const data: OnboardingData = {
    experienceLevel: null,
    goals: [],
  };

  function render(): void {
    container.innerHTML = `
      <div class="onboarding">
        ${renderStep(0)}
        ${renderStep(1)}
        ${renderStep(2)}
        ${renderStep(3)}
        ${renderStep(4)}
        <nav class="onboarding__nav">
          <button class="btn btn--secondary" data-action="onboarding-back"
            ${currentStep === 0 ? 'style="visibility:hidden"' : ''}>Back</button>
          <div class="onboarding__dots">
            ${Array.from({ length: TOTAL_STEPS }, (_, i) => {
              let cls = 'onboarding__dot';
              if (i === currentStep) cls += ' onboarding__dot--active';
              else if (i < currentStep) cls += ' onboarding__dot--completed';
              return `<span class="${cls}"></span>`;
            }).join('')}
          </div>
          ${currentStep === TOTAL_STEPS - 1
            ? `<button class="btn btn--primary" data-action="onboarding-finish">Start Drumming</button>`
            : `<button class="btn btn--primary" data-action="onboarding-next">Next</button>`
          }
        </nav>
      </div>
    `;

    bindEvents();
  }

  function renderStep(step: number): string {
    const active = step === currentStep ? ' onboarding__step--active' : '';
    switch (step) {
      case 0:
        return `
          <div class="onboarding__step${active}" data-step="0">
            <div class="onboarding__icon"><i class="fas fa-drum"></i></div>
            <h1 class="onboarding__title">Welcome to DrumFlow!</h1>
            <p class="onboarding__text">
              Your personal drum practice companion. Build skills with guided rudiment exercises,
              real-time MIDI feedback, and AI-powered lesson plans.
            </p>
          </div>
        `;
      case 1:
        return `
          <div class="onboarding__step${active}" data-step="1">
            <div class="onboarding__icon"><i class="fas fa-user"></i></div>
            <h1 class="onboarding__title">What's your drumming experience?</h1>
            <p class="onboarding__text">This helps us tailor your experience.</p>
            <div class="onboarding__options">
              <label class="onboarding__option${data.experienceLevel === 'beginner' ? ' onboarding__option--selected' : ''}">
                <input type="radio" name="experience" value="beginner"
                  ${data.experienceLevel === 'beginner' ? 'checked' : ''}>
                Complete beginner
              </label>
              <label class="onboarding__option${data.experienceLevel === 'some-experience' ? ' onboarding__option--selected' : ''}">
                <input type="radio" name="experience" value="some-experience"
                  ${data.experienceLevel === 'some-experience' ? 'checked' : ''}>
                Some experience
              </label>
              <label class="onboarding__option${data.experienceLevel === 'returning' ? ' onboarding__option--selected' : ''}">
                <input type="radio" name="experience" value="returning"
                  ${data.experienceLevel === 'returning' ? 'checked' : ''}>
                Returning after a break
              </label>
            </div>
          </div>
        `;
      case 2:
        return `
          <div class="onboarding__step${active}" data-step="2">
            <div class="onboarding__icon"><i class="fas fa-bullseye"></i></div>
            <h1 class="onboarding__title">What do you want to achieve?</h1>
            <p class="onboarding__text">Select all that apply.</p>
            <div class="onboarding__options">
              ${renderGoalCheckbox('Learn rudiments')}
              ${renderGoalCheckbox('Improve timing')}
              ${renderGoalCheckbox('Play along with songs')}
              ${renderGoalCheckbox('Get lesson plans')}
            </div>
          </div>
        `;
      case 3:
        return `
          <div class="onboarding__step${active}" data-step="3">
            <div class="onboarding__icon"><i class="fas fa-plug"></i></div>
            <h1 class="onboarding__title">Connect your drum kit</h1>
            <p class="onboarding__text">
              DrumFlow works best with a MIDI electronic drum kit. Connect your kit via USB
              and configure it in MIDI Setup.
            </p>
            <button class="btn btn--primary" data-action="onboarding-midi-setup">Set up MIDI</button>
            <button class="btn btn--ghost" data-action="onboarding-skip-midi">Skip for now</button>
          </div>
        `;
      case 4:
        return `
          <div class="onboarding__step${active}" data-step="4">
            <div class="onboarding__icon"><i class="fas fa-check-circle"></i></div>
            <h1 class="onboarding__title">You're all set!</h1>
            <p class="onboarding__text">
              Your preferences have been saved. Jump into the dashboard to start practicing.
            </p>
          </div>
        `;
      default:
        return '';
    }
  }

  function renderGoalCheckbox(label: string): string {
    const checked = data.goals.includes(label);
    return `
      <label class="onboarding__option${checked ? ' onboarding__option--selected' : ''}">
        <input type="checkbox" name="goals" value="${label}" ${checked ? 'checked' : ''}>
        ${label}
      </label>
    `;
  }

  function bindEvents(): void {
    // Back button
    const backBtn = container.querySelector('[data-action="onboarding-back"]');
    backBtn?.addEventListener('click', () => {
      if (currentStep > 0) {
        currentStep--;
        render();
      }
    });

    // Next button
    const nextBtn = container.querySelector('[data-action="onboarding-next"]');
    nextBtn?.addEventListener('click', () => {
      if (validateOnboardingStep(currentStep, data) && currentStep < TOTAL_STEPS - 1) {
        currentStep++;
        render();
      }
    });

    // Finish button
    const finishBtn = container.querySelector('[data-action="onboarding-finish"]');
    finishBtn?.addEventListener('click', async () => {
      await saveOnboardingData();
      onComplete();
    });

    // Experience radio buttons
    const radios = container.querySelectorAll<HTMLInputElement>('input[name="experience"]');
    radios.forEach((radio) => {
      radio.addEventListener('change', () => {
        data.experienceLevel = radio.value;
        render();
      });
    });

    // Goal checkboxes
    const checkboxes = container.querySelectorAll<HTMLInputElement>('input[name="goals"]');
    checkboxes.forEach((checkbox) => {
      checkbox.addEventListener('change', () => {
        if (checkbox.checked) {
          if (!data.goals.includes(checkbox.value)) {
            data.goals.push(checkbox.value);
          }
        } else {
          data.goals = data.goals.filter((g) => g !== checkbox.value);
        }
        render();
      });
    });

    // MIDI setup button — navigate to MIDI setup (skip to complete step)
    const midiBtn = container.querySelector('[data-action="onboarding-midi-setup"]');
    midiBtn?.addEventListener('click', () => {
      currentStep = TOTAL_STEPS - 1;
      render();
    });

    // Skip MIDI button
    const skipMidiBtn = container.querySelector('[data-action="onboarding-skip-midi"]');
    skipMidiBtn?.addEventListener('click', () => {
      currentStep = TOTAL_STEPS - 1;
      render();
    });
  }

  async function saveOnboardingData(): Promise<void> {
    const settings = await window.electronAPI.getSettings();
    settings.general.onboardingComplete = true;
    settings.general.experienceLevel = data.experienceLevel as
      | 'beginner'
      | 'some-experience'
      | 'returning'
      | null;
    settings.general.goals = data.goals;
    await window.electronAPI.saveSettings(settings);
  }

  // Initial render
  render();
}
