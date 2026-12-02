import { createSnowies, type SnowiesOptions, type SnowiesPreset } from '../../src/index';

const snowies = createSnowies({
  preset: 'classic',
  toggleButton: { persist: false },
});

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const optSnow = el<HTMLInputElement>('opt-snow');
const optContrasting = el<HTMLInputElement>('opt-contrasting');
const optLights = el<HTMLInputElement>('opt-lights');
const optBurst = el<HTMLInputElement>('opt-burst');
const optButtonSnow = el<HTMLInputElement>('opt-button-snow');
const optToggle = el<HTMLInputElement>('opt-toggle');
const optDensity = el<HTMLSelectElement>('opt-density');
const optPalette = el<HTMLSelectElement>('opt-palette');
const optBackdrop = el<HTMLSelectElement>('opt-backdrop');
const optSchedule = el<HTMLSelectElement>('opt-schedule');
const optButtonSnowStyle = el<HTMLSelectElement>('opt-button-snow-style');
const optButtonSnowMode = el<HTMLSelectElement>('opt-button-snow-mode');
const optToggleVariant = el<HTMLSelectElement>('opt-toggle-variant');
const optToggleTheme = el<HTMLSelectElement>('opt-toggle-theme');
const codePreview = el<HTMLElement>('code-preview');
const copyBtn = el<HTMLButtonElement>('copy-code-btn');
const copyLabel = el<HTMLSpanElement>('copy-label');
const toggleBgBtn = el<HTMLButtonElement>('toggle-bg-btn');
const presetContainer = el<HTMLDivElement>('preset-buttons');
const codeTabs = el<HTMLDivElement>('code-tabs');

let currentPreset: SnowiesPreset = 'classic';
let activeTab: 'esm' | 'cdn' = 'esm';

function buildOptions(): SnowiesOptions {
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
      contrasting: optContrasting.checked,
    },
    lights: {
      enabled: optLights.checked,
      palette: optPalette.value as 'classic' | 'warm' | 'ice',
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
      variant: optToggleVariant.value as 'icon' | 'pill',
      theme: optToggleTheme.value as 'minimal' | 'dark' | 'light' | 'festive',
      persist: false,
    },
    schedule,
  };
}

function renderCode(opts: SnowiesOptions) {
  if (activeTab === 'cdn') {
    const attrs = [`data-preset="${opts.preset ?? 'classic'}"`];
    if (!optSnow.checked) attrs.push('data-snow="false"');
    if (!optLights.checked) attrs.push('data-lights="false"');
    if (!optBurst.checked) attrs.push('data-burst="false"');
    if (!optButtonSnow.checked) attrs.push('data-button-snow="false"');
    if (!optToggle.checked) attrs.push('data-toggle="false"');
    if (opts.schedule && typeof opts.schedule === 'object') {
      attrs.push(`data-from="${opts.schedule.from}"`, `data-to="${opts.schedule.to}"`);
    }
    codePreview.textContent = `<script\n  src="https://unpkg.com/snowies"\n  ${attrs.join('\n  ')}\n  defer\n></script>`;
    return;
  }

  codePreview.textContent = `import { createSnowies } from 'snowies';\n\ncreateSnowies(${JSON.stringify(opts, null, 2)});`;
}

function syncFromControls() {
  const opts = buildOptions();
  snowies.update(opts);
  renderCode(opts);
}

function syncControlsFromState() {
  const { config } = snowies.getState();
  optSnow.checked = config.snow.enabled;
  optContrasting.checked = config.snow.contrasting;
  optDensity.value = String(config.snow.density);
  optLights.checked = config.lights.enabled;
  optPalette.value = typeof config.lights.palette === 'string' ? config.lights.palette : 'classic';
  optBackdrop.value = config.lights.backdrop;
  optBurst.checked = config.buttonBurst.enabled;
  optButtonSnow.checked = config.buttonSnow.enabled;
  optButtonSnowStyle.value = config.buttonSnow.style;
  optButtonSnowMode.value = config.buttonSnow.mode;
  optToggle.checked = config.toggleButton.enabled;
  optToggleVariant.value = config.toggleButton.variant;
  optToggleTheme.value = config.toggleButton.theme;
}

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
  renderCode(buildOptions());
});

codeTabs.addEventListener('click', (event) => {
  const tab = (event.target as Element).closest<HTMLButtonElement>('[data-tab]');
  if (!tab) return;
  activeTab = tab.dataset.tab as 'esm' | 'cdn';
  codeTabs.querySelectorAll('.tab').forEach((t) => t.classList.remove('is-active'));
  tab.classList.add('is-active');
  renderCode(buildOptions());
});

[
  optSnow,
  optContrasting,
  optLights,
  optBurst,
  optButtonSnow,
  optToggle,
  optDensity,
  optPalette,
  optBackdrop,
  optSchedule,
  optButtonSnowStyle,
  optButtonSnowMode,
  optToggleVariant,
  optToggleTheme,
].forEach((input) => input.addEventListener('change', syncFromControls));

toggleBgBtn.addEventListener('click', () => {
  const isLight = document.body.classList.toggle('theme-light');
  document.body.classList.toggle('theme-dark', !isLight);
  optContrasting.checked = isLight;
  optToggleTheme.value = isLight ? 'light' : 'minimal';
  syncFromControls();
});

copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(codePreview.textContent ?? '');
    copyLabel.textContent = 'Copiado';
    setTimeout(() => {
      copyLabel.textContent = 'Copiar';
    }, 1500);
  } catch {
    copyLabel.textContent = 'Error';
  }
});

renderCode(buildOptions());
