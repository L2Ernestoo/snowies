import {
  createSnowies,
  type LightsAnimation,
  type SnowContrasting,
  type SnowiesOptions,
  type SnowiesPreset,
  type ToggleButtonPosition,
} from '../../src/index';
import {
  generateAiPrompt,
  generateCdnSnippet,
  generateEsmSnippet,
  type PlaygroundState,
} from './codegen';
import { PLAYGROUND_COPY, type PlaygroundCopy, type PlaygroundLang } from './i18n';

const LANG_STORAGE_KEY = 'snowies:playground-lang';

function detectInitialLang(): PlaygroundLang {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'es' || saved === 'en') return saved;
  } catch {
    // ignore
  }
  return navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en';
}

let currentLang: PlaygroundLang = detectInitialLang();
let currentPreset: SnowiesPreset = 'classic';
let activeTab: 'esm' | 'cdn' | 'prompt' = 'esm';

const snowies = createSnowies({
  preset: 'classic',
  toggleButton: { persist: false },
});

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const optSnow = el<HTMLInputElement>('opt-snow');
const optMouseWind = el<HTMLInputElement>('opt-mouse-wind');
const optLights = el<HTMLInputElement>('opt-lights');
const optBurst = el<HTMLInputElement>('opt-burst');
const optButtonSnow = el<HTMLInputElement>('opt-button-snow');
const optToggle = el<HTMLInputElement>('opt-toggle');
const optDensity = el<HTMLSelectElement>('opt-density');
const optContrasting = el<HTMLSelectElement>('opt-contrasting');
const optPalette = el<HTMLSelectElement>('opt-palette');
const optLightsAnim = el<HTMLSelectElement>('opt-lights-anim');
const optBackdrop = el<HTMLSelectElement>('opt-backdrop');
const optSchedule = el<HTMLSelectElement>('opt-schedule');
const optButtonSnowStyle = el<HTMLSelectElement>('opt-button-snow-style');
const optButtonSnowMode = el<HTMLSelectElement>('opt-button-snow-mode');
const optTogglePos = el<HTMLSelectElement>('opt-toggle-pos');
const optToggleVariant = el<HTMLSelectElement>('opt-toggle-variant');
const optToggleTheme = el<HTMLSelectElement>('opt-toggle-theme');
const optTextOn = el<HTMLInputElement>('opt-text-on');
const optTextOff = el<HTMLInputElement>('opt-text-off');
const codePreview = el<HTMLElement>('code-preview');
const codePre = codePreview.parentElement as HTMLPreElement;
const copyBtn = el<HTMLButtonElement>('copy-code-btn');
const copyLabel = el<HTMLSpanElement>('copy-label');
const copyInstallBtn = el<HTMLButtonElement>('copy-install-btn');
const copyInstallLabel = el<HTMLSpanElement>('copy-install-label');
const toggleBgBtn = el<HTMLButtonElement>('toggle-bg-btn');
const presetContainer = el<HTMLDivElement>('preset-buttons');
const codeTabs = el<HTMLDivElement>('code-tabs');
const langSwitch = el<HTMLDivElement>('lang-switch');

function parseContrasting(val: string): SnowContrasting {
  if (val === 'true') return true;
  if (val === 'false') return false;
  return 'auto';
}

function readState(): PlaygroundState {
  const schedule =
    optSchedule.value === 'dec-jan'
      ? { from: '12-01', to: '01-06' }
      : optSchedule.value === 'out'
        ? { from: '07-01', to: '07-15' }
        : false;

  return {
    preset: currentPreset,
    snow: {
      enabled: optSnow.checked,
      density: optDensity.value as 'light' | 'medium' | 'heavy',
      contrasting: parseContrasting(optContrasting.value),
      mouseWind: optMouseWind.checked,
    },
    lights: {
      enabled: optLights.checked,
      palette: optPalette.value as 'classic' | 'warm' | 'ice',
      animation: optLightsAnim.value as LightsAnimation,
      backdrop: optBackdrop.value as 'pine' | 'transparent' | 'dark',
    },
    buttonBurst: {
      enabled: optBurst.checked,
    },
    buttonSnow: {
      enabled: optButtonSnow.checked,
      style: optButtonSnowStyle.value as 'subtle' | 'fluffy',
      mode: optButtonSnowMode.value as 'manual' | 'all',
    },
    toggleButton: {
      enabled: optToggle.checked,
      position: optTogglePos.value as ToggleButtonPosition,
      variant: optToggleVariant.value as 'icon' | 'pill',
      theme: optToggleTheme.value as 'minimal' | 'dark' | 'light' | 'festive',
      textOn: optTextOn.value,
      textOff: optTextOff.value,
    },
    schedule,
  };
}

function toRuntimeOptions(state: PlaygroundState): SnowiesOptions {
  return {
    preset: state.preset,
    snow: state.snow,
    lights: state.lights,
    buttonBurst: state.buttonBurst,
    buttonSnow: state.buttonSnow,
    toggleButton: {
      enabled: state.toggleButton.enabled,
      position: state.toggleButton.position,
      variant: state.toggleButton.variant,
      theme: state.toggleButton.theme,
      ...(state.toggleButton.textOn.trim() ? { textOn: state.toggleButton.textOn.trim() } : {}),
      ...(state.toggleButton.textOff.trim() ? { textOff: state.toggleButton.textOff.trim() } : {}),
      persist: false,
    },
    schedule: state.schedule,
  };
}

function renderCode(state: PlaygroundState) {
  codePre.classList.toggle('is-wrapped', activeTab === 'prompt');

  if (activeTab === 'cdn') {
    codePreview.textContent = generateCdnSnippet(state);
    return;
  }

  if (activeTab === 'prompt') {
    codePreview.textContent = generateAiPrompt(state, currentLang);
    return;
  }

  codePreview.textContent = generateEsmSnippet(state);
}

function applyLanguage(lang: PlaygroundLang) {
  currentLang = lang;
  document.documentElement.lang = lang;

  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // ignore
  }

  const dict = PLAYGROUND_COPY[lang];
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((node) => {
    const key = node.dataset.i18n as keyof PlaygroundCopy | undefined;
    if (key && dict[key]) {
      node.textContent = dict[key];
    }
  });

  toggleBgBtn.setAttribute('aria-label', dict.themeAria);
  toggleBgBtn.setAttribute('title', dict.themeAria);
  copyLabel.textContent = dict.copy;
  copyInstallLabel.textContent = dict.copy;

  langSwitch.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.lang === lang);
  });

  renderCode(readState());
}

function syncFromControls() {
  const state = readState();
  snowies.update(toRuntimeOptions(state));
  renderCode(state);
}

function syncControlsFromState() {
  const { config } = snowies.getState();
  optSnow.checked = config.snow.enabled;
  optMouseWind.checked = config.snow.mouseWind;
  optContrasting.value = String(config.snow.contrasting);
  optDensity.value = String(config.snow.density);
  optLights.checked = config.lights.enabled;
  optPalette.value = typeof config.lights.palette === 'string' ? config.lights.palette : 'classic';
  optLightsAnim.value = config.lights.animation;
  optBackdrop.value = config.lights.backdrop;
  optBurst.checked = config.buttonBurst.enabled;
  optButtonSnow.checked = config.buttonSnow.enabled;
  optButtonSnowStyle.value = config.buttonSnow.style;
  optButtonSnowMode.value = config.buttonSnow.mode;
  optToggle.checked = config.toggleButton.enabled;
  optTogglePos.value = config.toggleButton.position;
  optToggleVariant.value = config.toggleButton.variant;
  optToggleTheme.value = config.toggleButton.theme;
}

langSwitch.addEventListener('click', (event) => {
  const btn = (event.target as Element).closest<HTMLButtonElement>('[data-lang]');
  if (!btn) return;
  applyLanguage(btn.dataset.lang as PlaygroundLang);
});

presetContainer.addEventListener('click', (event) => {
  const btn = (event.target as Element).closest<HTMLButtonElement>('[data-preset]');
  if (!btn) return;
  currentPreset = btn.dataset.preset as SnowiesPreset;

  presetContainer.querySelectorAll('.pill').forEach((c) => c.classList.remove('is-active'));
  btn.classList.add('is-active');

  if (currentPreset === 'light') {
    document.body.classList.add('theme-light');
    document.body.classList.remove('theme-dark');
  } else {
    document.body.classList.add('theme-dark');
    document.body.classList.remove('theme-light');
  }

  snowies.update({ preset: currentPreset, toggleButton: { persist: false } });
  syncControlsFromState();
  renderCode(readState());
});

codeTabs.addEventListener('click', (event) => {
  const tab = (event.target as Element).closest<HTMLButtonElement>('[data-tab]');
  if (!tab) return;
  activeTab = tab.dataset.tab as 'esm' | 'cdn' | 'prompt';
  codeTabs.querySelectorAll('.tab').forEach((t) => t.classList.remove('is-active'));
  tab.classList.add('is-active');
  renderCode(readState());
});

[
  optSnow,
  optMouseWind,
  optLights,
  optBurst,
  optButtonSnow,
  optToggle,
  optDensity,
  optContrasting,
  optPalette,
  optLightsAnim,
  optBackdrop,
  optSchedule,
  optButtonSnowStyle,
  optButtonSnowMode,
  optTogglePos,
  optToggleVariant,
  optToggleTheme,
].forEach((input) => input.addEventListener('change', syncFromControls));

[optTextOn, optTextOff].forEach((input) => input.addEventListener('input', syncFromControls));

toggleBgBtn.addEventListener('click', () => {
  const isLight = document.body.classList.toggle('theme-light');
  document.body.classList.toggle('theme-dark', !isLight);
  optToggleTheme.value = isLight ? 'light' : 'minimal';
  syncFromControls();
});

copyBtn.addEventListener('click', async () => {
  const dict = PLAYGROUND_COPY[currentLang];
  try {
    await navigator.clipboard.writeText(codePreview.textContent ?? '');
    copyLabel.textContent = dict.copied;
    setTimeout(() => {
      copyLabel.textContent = PLAYGROUND_COPY[currentLang].copy;
    }, 1500);
  } catch {
    copyLabel.textContent = dict.copyError;
  }
});

copyInstallBtn.addEventListener('click', async () => {
  const dict = PLAYGROUND_COPY[currentLang];
  try {
    await navigator.clipboard.writeText('npm install snowies');
    copyInstallLabel.textContent = dict.copied;
    setTimeout(() => {
      copyInstallLabel.textContent = PLAYGROUND_COPY[currentLang].copy;
    }, 1500);
  } catch {
    copyInstallLabel.textContent = dict.copyError;
  }
});

applyLanguage(currentLang);
