import type { UserSettings } from '../types/settings';
import { showToast } from '../components/toast';

/**
 * Settings Page — Full settings form with all sections.
 */

export function renderSettingsPage(container: HTMLElement): void {
  container.innerHTML = `
    <div class="settings" data-testid="page-settings">
      <form id="settings-form" class="settings__form">
        <!-- General Section -->
        <section class="settings__section">
          <h2 class="settings__section-title">
            <i class="fas fa-palette"></i> General
          </h2>
          <div class="settings__field">
            <label class="settings__label" for="settings-theme">Theme</label>
            <select id="settings-theme" class="input settings__select" name="theme">
              <option value="dark">Dark</option>
              <option value="light">Light</option>
              <option value="system">System</option>
              <option value="te-dark">TE Dark</option>
              <option value="te-light">TE Light</option>
            </select>
          </div>
        </section>

        <!-- Azure OpenAI Section -->
        <section class="settings__section">
          <h2 class="settings__section-title">
            <i class="fas fa-brain"></i> Azure OpenAI
          </h2>
          <div class="settings__field">
            <label class="settings__label" for="settings-azure-endpoint">Endpoint</label>
            <input id="settings-azure-endpoint" class="input" type="url" name="azureEndpoint"
              placeholder="https://your-resource.openai.azure.com/" />
          </div>
          <div class="settings__field">
            <label class="settings__label" for="settings-azure-key">API Key</label>
            <div class="settings__field-row">
              <input id="settings-azure-key" class="input" type="password" name="azureApiKey"
                placeholder="Enter API key" />
              <button type="button" id="toggle-azure-key" class="btn btn--ghost settings__toggle-vis"
                aria-label="Show API key">
                <i class="fas fa-eye"></i>
              </button>
            </div>
          </div>
          <div class="settings__field">
            <label class="settings__label" for="settings-azure-deployment">Deployment</label>
            <input id="settings-azure-deployment" class="input" type="text" name="azureDeployment"
              placeholder="e.g. gpt-4" />
          </div>
          <div class="settings__field">
            <label class="settings__label" for="settings-azure-model">Model</label>
            <input id="settings-azure-model" class="input" type="text" name="azureModel"
              placeholder="e.g. gpt-4" />
          </div>
          <div class="settings__field">
            <label class="settings__label" for="settings-azure-api-version">API Version</label>
            <input id="settings-azure-api-version" class="input" type="text" name="azureApiVersion"
              placeholder="e.g. 2024-04-01-preview" />
          </div>
          <div class="settings__field">
            <button type="button" id="test-azure-btn" class="btn btn--secondary">
              <i class="fas fa-vial"></i> Test Connection
            </button>
            <span id="azure-test-result" class="settings__test-result"></span>
          </div>
        </section>

        <!-- Google API Key Section -->
        <section class="settings__section">
          <h2 class="settings__section-title">
            <i class="fab fa-youtube"></i> YouTube / Google API
          </h2>
          <div class="settings__field">
            <label class="settings__label" for="settings-google-key">Google API Key</label>
            <div class="settings__field-row">
              <input id="settings-google-key" class="input" type="password" name="googleApiKey"
                placeholder="Enter Google API key" />
              <button type="button" id="toggle-google-key" class="btn btn--ghost settings__toggle-vis"
                aria-label="Show API key">
                <i class="fas fa-eye"></i>
              </button>
            </div>
          </div>
          <div class="settings__field">
            <button type="button" id="test-google-btn" class="btn btn--secondary">
              <i class="fas fa-vial"></i> Test API Key
            </button>
            <span id="google-test-result" class="settings__test-result"></span>
          </div>
        </section>

        <!-- MIDI Defaults Section -->
        <section class="settings__section">
          <h2 class="settings__section-title">
            <i class="fas fa-plug"></i> MIDI Defaults
          </h2>
          <div class="settings__field">
            <label class="settings__label" for="settings-midi-channel">MIDI Channel</label>
            <input id="settings-midi-channel" class="input" type="number" name="midiChannel"
              min="1" max="16" />
          </div>
          <div class="settings__field">
            <label class="settings__label" for="settings-hihat-cc">Hi-Hat Pedal CC</label>
            <input id="settings-hihat-cc" class="input" type="number" name="hihatPedalCC"
              min="0" max="127" />
          </div>
          <div class="settings__field">
            <label class="settings__label" for="settings-latency">Latency Offset (ms)</label>
            <input id="settings-latency" class="input" type="number" name="latencyOffsetMs"
              min="-100" max="100" />
          </div>
        </section>

        <!-- Practice Defaults Section -->
        <section class="settings__section">
          <h2 class="settings__section-title">
            <i class="fas fa-drum"></i> Practice Defaults
          </h2>
          <div class="settings__field">
            <label class="settings__label" for="settings-bpm">Default BPM</label>
            <input id="settings-bpm" class="input" type="number" name="defaultBpm"
              min="20" max="300" />
          </div>
          <div class="settings__field">
            <label class="settings__label" for="settings-duration">Duration (minutes)</label>
            <input id="settings-duration" class="input" type="number" name="defaultDurationMinutes"
              min="1" max="60" />
          </div>
          <div class="settings__field">
            <label class="settings__label" for="settings-countin">Count-In Bars</label>
            <input id="settings-countin" class="input" type="number" name="countInBars"
              min="0" max="4" />
          </div>
          <div class="settings__field settings__field--inline">
            <label class="settings__label" for="settings-metronome">Metronome Enabled</label>
            <input id="settings-metronome" class="settings__checkbox" type="checkbox" name="metronomeEnabled" />
          </div>
          <div class="settings__field">
            <label class="settings__label" for="settings-timing">Timing Window</label>
            <select id="settings-timing" class="input settings__select" name="timingWindow">
              <option value="beginner">Beginner (wide)</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced (tight)</option>
            </select>
          </div>
        </section>

        <!-- Data Management Section -->
        <section class="settings__section">
          <h2 class="settings__section-title">
            <i class="fas fa-database"></i> Data Management
          </h2>
          <div class="settings__field">
            <p class="settings__hint">Export all your practice data, settings, videos, and conversations to a JSON file, or import from a previous export.</p>
          </div>
          <div class="settings__field-row">
            <button type="button" id="data-export-btn" class="btn btn--secondary">
              <i class="fas fa-download"></i> Export Data
            </button>
            <button type="button" id="data-import-btn" class="btn btn--secondary">
              <i class="fas fa-upload"></i> Import Data
            </button>
            <span id="data-transfer-status" class="settings__save-status"></span>
          </div>
        </section>

        <!-- Actions -->
        <div class="settings__actions">
          <button type="submit" class="btn btn--primary">
            <i class="fas fa-save"></i> Save Settings
          </button>
          <button type="button" id="settings-reset" class="btn btn--ghost">
            Reset to Defaults
          </button>
          <span id="settings-save-status" class="settings__save-status"></span>
        </div>
      </form>
    </div>
  `;

  initSettingsPage();
}

async function initSettingsPage(): Promise<void> {
  const settings = await window.electronAPI.getSettings();
  populateForm(settings);

  const form = document.getElementById('settings-form') as HTMLFormElement;
  form?.addEventListener('submit', handleSave);

  document.getElementById('settings-reset')?.addEventListener('click', handleReset);

  // Password visibility toggles
  setupPasswordToggle('toggle-azure-key', 'settings-azure-key');
  setupPasswordToggle('toggle-google-key', 'settings-google-key');

  // Data export/import
  document.getElementById('data-export-btn')?.addEventListener('click', handleExport);
  document.getElementById('data-import-btn')?.addEventListener('click', handleImport);
}

function populateForm(settings: UserSettings): void {
  setVal('settings-theme', settings.general.theme);
  setVal('settings-azure-endpoint', settings.azureOpenAI.endpoint);
  setVal('settings-azure-key', settings.azureOpenAI.apiKey);
  setVal('settings-azure-deployment', settings.azureOpenAI.deployment);
  setVal('settings-azure-model', settings.azureOpenAI.model);
  setVal('settings-azure-api-version', settings.azureOpenAI.apiVersion || '2024-04-01-preview');
  setVal('settings-google-key', settings.googleApiKey);
  setVal('settings-midi-channel', String(settings.midi.channel));
  setVal('settings-hihat-cc', String(settings.midi.hihatPedalCC));
  setVal('settings-latency', String(settings.midi.latencyOffsetMs));
  setVal('settings-bpm', String(settings.practice.defaultBpm));
  setVal('settings-duration', String(settings.practice.defaultDurationMinutes));
  setVal('settings-countin', String(settings.practice.countInBars));
  setVal('settings-timing', settings.practice.timingWindow);

  const metronome = document.getElementById('settings-metronome') as HTMLInputElement;
  if (metronome) metronome.checked = settings.practice.metronomeEnabled;
}

function extractFormData(): UserSettings {
  const currentTheme = getVal('settings-theme') as 'dark' | 'light' | 'system' | 'te-dark' | 'te-light';
  const metronome = document.getElementById('settings-metronome') as HTMLInputElement;

  return {
    general: {
      theme: currentTheme,
      onboardingComplete: false,
      experienceLevel: null,
      goals: [],
    },
    azureOpenAI: {
      endpoint: getVal('settings-azure-endpoint'),
      apiKey: getVal('settings-azure-key'),
      deployment: getVal('settings-azure-deployment'),
      model: getVal('settings-azure-model'),
      apiVersion: getVal('settings-azure-api-version') || '2024-04-01-preview',
    },
    googleApiKey: getVal('settings-google-key'),
    midi: {
      defaultDeviceName: null,
      channel: clamp(parseInt(getVal('settings-midi-channel'), 10) || 10, 1, 16),
      hihatPedalCC: clamp(parseInt(getVal('settings-hihat-cc'), 10) || 4, 0, 127),
      latencyOffsetMs: clamp(parseInt(getVal('settings-latency'), 10) || 0, -100, 100),
      padMap: {}, // preserved from loaded settings below
    },
    practice: {
      defaultBpm: clamp(parseInt(getVal('settings-bpm'), 10) || 80, 20, 300),
      defaultDurationMinutes: clamp(parseInt(getVal('settings-duration'), 10) || 5, 1, 60),
      countInBars: clamp(parseInt(getVal('settings-countin'), 10) || 1, 0, 4),
      metronomeEnabled: metronome?.checked ?? true,
      timingWindow: getVal('settings-timing') as 'beginner' | 'intermediate' | 'advanced',
    },
  };
}

async function handleSave(e: Event): Promise<void> {
  e.preventDefault();
  const status = document.getElementById('settings-save-status');

  // Merge extracted form data with current settings to preserve padMap and other fields
  const currentSettings = await window.electronAPI.getSettings();
  const formData = extractFormData();

  const merged: UserSettings = {
    ...formData,
    general: {
      ...currentSettings.general,
      theme: formData.general.theme,
    },
    midi: {
      ...formData.midi,
      padMap: currentSettings.midi.padMap,
    },
  };

  const result = await window.electronAPI.saveSettings(merged);

  if (status) {
    if (result.success) {
      status.textContent = 'Settings saved';
      status.className = 'settings__save-status settings__save-status--success';
    } else {
      status.textContent = 'Failed to save';
      status.className = 'settings__save-status settings__save-status--error';
      showToast({ message: 'Could not save settings. Please try again.', type: 'error' });
    }
    setTimeout(() => {
      status.textContent = '';
      status.className = 'settings__save-status';
    }, 3000);
  }

  // Apply theme immediately
  document.documentElement.setAttribute('data-theme',
    formData.general.theme === 'system'
      ? (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
      : formData.general.theme
  );
}

async function handleReset(): Promise<void> {
  const { DEFAULT_SETTINGS } = await import('../types/settings');
  populateForm(DEFAULT_SETTINGS);
}

async function handleExport(): Promise<void> {
  const status = document.getElementById('data-transfer-status');
  const btn = document.getElementById('data-export-btn') as HTMLButtonElement;
  if (btn) btn.disabled = true;

  try {
    const result = await window.electronAPI.exportData();
    if (status) {
      if (result.canceled) {
        status.textContent = '';
      } else if (result.success) {
        status.textContent = 'Data exported successfully';
        status.className = 'settings__save-status settings__save-status--success';
      } else {
        status.textContent = result.error || 'Export failed';
        status.className = 'settings__save-status settings__save-status--error';
      }
      setTimeout(() => {
        status.textContent = '';
        status.className = 'settings__save-status';
      }, 3000);
    }
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function handleImport(): Promise<void> {
  const status = document.getElementById('data-transfer-status');
  const btn = document.getElementById('data-import-btn') as HTMLButtonElement;
  if (btn) btn.disabled = true;

  try {
    const result = await window.electronAPI.importData();
    if (status) {
      if (result.canceled) {
        status.textContent = '';
      } else if (result.success) {
        status.textContent = 'Data imported — reloading settings...';
        status.className = 'settings__save-status settings__save-status--success';
        // Reload the settings form to show imported values
        setTimeout(async () => {
          const settings = await window.electronAPI.getSettings();
          populateForm(settings);
          status.textContent = 'Import complete';
          setTimeout(() => {
            status.textContent = '';
            status.className = 'settings__save-status';
          }, 3000);
        }, 500);
      } else {
        status.textContent = result.error || 'Import failed';
        status.className = 'settings__save-status settings__save-status--error';
        showToast({ message: result.error || 'Import file is invalid. Please check the file format.', type: 'error' });
        setTimeout(() => {
          status.textContent = '';
          status.className = 'settings__save-status';
        }, 3000);
      }
    }
  } finally {
    if (btn) btn.disabled = false;
  }
}

function setupPasswordToggle(toggleId: string, inputId: string): void {
  const toggle = document.getElementById(toggleId);
  const input = document.getElementById(inputId) as HTMLInputElement;
  if (!toggle || !input) return;

  toggle.addEventListener('click', () => {
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    const icon = toggle.querySelector('i');
    if (icon) {
      icon.className = isPassword ? 'fas fa-eye-slash' : 'fas fa-eye';
    }
    toggle.setAttribute('aria-label', isPassword ? 'Hide API key' : 'Show API key');
  });
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function getVal(id: string): string {
  return (document.getElementById(id) as HTMLInputElement)?.value ?? '';
}

function setVal(id: string, value: string): void {
  const el = document.getElementById(id) as HTMLInputElement;
  if (el) el.value = value;
}
