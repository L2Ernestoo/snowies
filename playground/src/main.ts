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
const optGarland = el<HTMLInputElement>('opt-garland');
const optToggle = el<HTMLInputElement>('opt-toggle');
const optDensity = el<HTMLSelectElement>('opt-density');
const optPalette = el<HTMLSelectElement>('opt-palette');
const optBackdrop = el<HTMLSelectElement>('opt-backdrop');
const optSchedule = el<HTMLSelectElement>('opt-schedule');
const codePreview = el<HTMLElement>('code-preview');
const copyBtn = el<HTMLButtonElement>('copy-code-btn');
const toggleBgBtn = el<HTMLButtonElement>('toggle-bg-btn');
const presetContainer = el<HTMLDivElement>('preset-buttons');

let currentPreset: SnowiesPreset = 'classic';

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
      snowCap: optBurst.checked,
    },
    garland: {
      enabled: optGarland.checked,
      compact: true,
    },
    toggleButton: {
      enabled: optToggle.checked,
      persist: false,
    },
    schedule,
  };
}

function renderCode(opts: SnowiesOptions) {
  const clean = { ...opts };
  codePreview.textContent = `import { createSnowies } from 'snowies';\n\ncreateSnowies(${JSON.stringify(clean, null, 2)});`;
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
  optGarland.checked = config.garland.enabled;
  optToggle.checked = config.toggleButton.enabled;
}

presetContainer.addEventListener('click', (event) => {
  const btn = (event.target as Element).closest<HTMLButtonElement>('[data-preset]');
  if (!btn) return;
  currentPreset = btn.dataset.preset as SnowiesPreset;

  presetContainer.querySelectorAll('.chip').forEach((c) => c.classList.remove('is-active'));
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

[
  optSnow,
  optContrasting,
  optLights,
  optBurst,
  optGarland,
  optToggle,
  optDensity,
  optPalette,
  optBackdrop,
  optSchedule,
].forEach((input) => input.addEventListener('change', syncFromControls));

toggleBgBtn.addEventListener('click', () => {
  const isLight = document.body.classList.toggle('theme-light');
  document.body.classList.toggle('theme-dark', !isLight);
  optContrasting.checked = isLight;
  syncFromControls();
});

copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(codePreview.textContent ?? '');
    copyBtn.textContent = '¡Copiado!';
    setTimeout(() => {
      copyBtn.textContent = 'Copiar código';
    }, 1500);
  } catch {
    copyBtn.textContent = 'Copia manual';
  }
});

renderCode(buildOptions());
