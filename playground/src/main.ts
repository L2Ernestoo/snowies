import {
  createSnowies,
  type LightsAnimation,
  type LightsStyle,
  type SnowContrasting,
  type SnowStyle,
  type SnowiesOptions,
  type SnowiesPreset,
  type ToggleButtonPosition,
} from '../../src/index';
import { es } from '../../src/locales/es';
import {
  generateAiPrompt,
  generateCdnSnippet,
  generateEsmSnippet,
  type PlaygroundState,
} from './codegen';
import { highlightCode } from './highlight';
import { PLAYGROUND_COPY, type PlaygroundCopy, type PlaygroundLang } from './i18n';

const LANG_STORAGE_KEY = 'snowies:playground-lang';
const MAX_LABEL_LEN = 20;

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
let rawOutput = '';

const snowies = createSnowies({
  preset: 'classic',
  labels: currentLang === 'es' ? es : undefined,
  toggleButton: { persist: false },
});

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const optSnow = el<HTMLInputElement>('opt-snow');
const optSnowAccumulate = el<HTMLInputElement>('opt-snow-accumulate');
const optMouseWind = el<HTMLInputElement>('opt-mouse-wind');
const optLights = el<HTMLInputElement>('opt-lights');
const optLightsInteractive = el<HTMLInputElement>('opt-lights-interactive');
const optBurst = el<HTMLInputElement>('opt-burst');
const optButtonSnow = el<HTMLInputElement>('opt-button-snow');
const optSanta = el<HTMLInputElement>('opt-santa');
const optSnowmen = el<HTMLInputElement>('opt-snowmen');
const optToggle = el<HTMLInputElement>('opt-toggle');
const optToggleMenu = el<HTMLInputElement>('opt-toggle-menu');
const optSnowStyle = el<HTMLSelectElement>('opt-snow-style');
const optDensity = el<HTMLSelectElement>('opt-density');
const optContrasting = el<HTMLSelectElement>('opt-contrasting');
const optLightsStyle = el<HTMLSelectElement>('opt-lights-style');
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
const countTextOn = el<HTMLSpanElement>('count-text-on');
const countTextOff = el<HTMLSpanElement>('count-text-off');
const pillTextFields = el<HTMLDivElement>('pill-text-fields');
const secSnow = el<HTMLDivElement>('sec-snow');
const secLights = el<HTMLDivElement>('sec-lights');
const secButtons = el<HTMLDivElement>('sec-buttons');
const secToggle = el<HTMLDivElement>('sec-toggle');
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
      style: optSnowStyle.value as SnowStyle,
      density: optDensity.value as 'light' | 'medium' | 'heavy',
      contrasting: parseContrasting(optContrasting.value),
      mouseWind: optMouseWind.checked,
      accumulate: optSnowAccumulate.checked,
    },
    lights: {
      enabled: optLights.checked,
      style: optLightsStyle.value as LightsStyle,
      palette: optPalette.value as 'classic' | 'warm' | 'ice',
      animation: optLightsAnim.value as LightsAnimation,
      backdrop: optBackdrop.value as 'pine' | 'transparent' | 'dark',
      interactive: optLightsInteractive.checked,
    },
    buttonBurst: {
      enabled: optBurst.checked,
    },
    buttonSnow: {
      enabled: optButtonSnow.checked,
      style: optButtonSnowStyle.value as 'subtle' | 'fluffy',
      mode: optButtonSnowMode.value as 'manual' | 'all',
    },
    scene: {
      santa: optSanta.checked,
      snowmen: optSnowmen.checked,
    },
    toggleButton: {
      enabled: optToggle.checked,
      menu: optToggleMenu.checked,
      position: optTogglePos.value as ToggleButtonPosition,
      variant: optToggleVariant.value as 'icon' | 'pill',
      theme: optToggleTheme.value as 'minimal' | 'dark' | 'light' | 'festive',
      textOn: optTextOn.value.slice(0, MAX_LABEL_LEN),
      textOff: optTextOff.value.slice(0, MAX_LABEL_LEN),
    },
    schedule,
  };
}

function toRuntimeOptions(state: PlaygroundState): SnowiesOptions {
  const textOn = state.toggleButton.textOn.trim();
  const textOff = state.toggleButton.textOff.trim();

  return {
    preset: state.preset,
    labels: currentLang === 'es' ? es : undefined,
    snow: state.snow,
    lights: state.lights,
    buttonBurst: state.buttonBurst,
    buttonSnow: state.buttonSnow,
    scene: {
      enabled: state.scene.santa || state.scene.snowmen,
      santa: state.scene.santa,
      snowmen: state.scene.snowmen,
    },
    toggleButton: {
      enabled: state.toggleButton.enabled,
      menu: state.toggleButton.menu,
      position: state.toggleButton.position,
      variant: state.toggleButton.variant,
      theme: state.toggleButton.theme,
      ...(textOn ? { textOn } : {}),
      ...(textOff ? { textOff } : {}),
      persist: false,
    },
    schedule: state.schedule,
  };
}

function syncUiVisibility(state: PlaygroundState) {
  secSnow.classList.toggle('is-disabled', !state.snow.enabled);
  secLights.classList.toggle('is-disabled', !state.lights.enabled);
  secButtons.classList.toggle('is-disabled', !state.buttonSnow.enabled);
  secToggle.classList.toggle('is-disabled', !state.toggleButton.enabled);

  pillTextFields.hidden = state.toggleButton.variant !== 'pill';
  countTextOn.textContent = `${optTextOn.value.length}/${MAX_LABEL_LEN}`;
  countTextOff.textContent = `${optTextOff.value.length}/${MAX_LABEL_LEN}`;
}

function renderCode(state: PlaygroundState) {
  codePre.classList.toggle('is-wrapped', activeTab === 'prompt');

  if (activeTab === 'cdn') {
    rawOutput = generateCdnSnippet(state);
    codePreview.innerHTML = highlightCode(rawOutput, 'cdn');
    return;
  }

  if (activeTab === 'prompt') {
    rawOutput = generateAiPrompt(state, currentLang);
    codePreview.textContent = rawOutput;
    return;
  }

  rawOutput = generateEsmSnippet(state);
  codePreview.innerHTML = highlightCode(rawOutput, 'esm');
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

  const state = readState();
  syncUiVisibility(state);
  renderCode(state);
}

function syncFromControls() {
  const state = readState();
  syncUiVisibility(state);
  snowies.update(toRuntimeOptions(state));
  renderCode(state);
}

function syncControlsFromState() {
  const { config } = snowies.getState();
  optSnow.checked = config.snow.enabled;
  optSnowAccumulate.checked = config.snow.accumulate;
  optMouseWind.checked = config.snow.mouseWind;
  optSnowStyle.value = config.snow.style;
  optContrasting.value = String(config.snow.contrasting);
  optDensity.value = String(config.snow.density);
  optLights.checked = config.lights.enabled;
  optLightsInteractive.checked = config.lights.interactive;
  optLightsStyle.value = config.lights.style;
  optPalette.value = typeof config.lights.palette === 'string' ? config.lights.palette : 'classic';
  optLightsAnim.value = config.lights.animation;
  optBackdrop.value = config.lights.backdrop;
  optBurst.checked = config.buttonBurst.enabled;
  optButtonSnow.checked = config.buttonSnow.enabled;
  optSanta.checked = config.scene.enabled && config.scene.santa;
  optSnowmen.checked = config.scene.enabled && config.scene.snowmen;
  optButtonSnowStyle.value = config.buttonSnow.style;
  optButtonSnowMode.value = config.buttonSnow.mode;
  optToggle.checked = config.toggleButton.enabled;
  optToggleMenu.checked = config.toggleButton.menu;
  optTogglePos.value = config.toggleButton.position;
  optToggleVariant.value = config.toggleButton.variant;
  optToggleTheme.value = config.toggleButton.theme;
}

langSwitch.addEventListener('click', (event) => {
  const btn = (event.target as Element).closest<HTMLButtonElement>('[data-lang]');
  if (!btn) return;
  applyLanguage(btn.dataset.lang as PlaygroundLang);
  snowies.update(toRuntimeOptions(readState()));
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

  snowies.update({
    preset: currentPreset,
    labels: currentLang === 'es' ? es : undefined,
    toggleButton: { persist: false },
  });
  syncControlsFromState();
  const state = readState();
  syncUiVisibility(state);
  renderCode(state);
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
  optSnowAccumulate,
  optMouseWind,
  optLights,
  optLightsInteractive,
  optBurst,
  optButtonSnow,
  optSanta,
  optSnowmen,
  optToggle,
  optToggleMenu,
  optSnowStyle,
  optDensity,
  optContrasting,
  optLightsStyle,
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
    await navigator.clipboard.writeText(rawOutput);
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
