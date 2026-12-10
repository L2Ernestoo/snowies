import {
  DEFAULT_CONFIG,
  PRESETS,
  type LightsAnimation,
  type LightsStyle,
  type SnowContrasting,
  type SnowStyle,
  type SnowiesPreset,
  type ToggleButtonPosition,
} from '../../src/index';
import type { PlaygroundLang } from './i18n';

export interface PlaygroundState {
  preset: SnowiesPreset;
  snow: {
    enabled: boolean;
    style: SnowStyle;
    density: 'light' | 'medium' | 'heavy';
    contrasting: SnowContrasting;
    mouseWind: boolean;
    accumulate: boolean;
  };
  lights: {
    enabled: boolean;
    style: LightsStyle;
    palette: 'classic' | 'warm' | 'ice';
    animation: LightsAnimation;
    backdrop: 'pine' | 'transparent' | 'dark';
    interactive: boolean;
  };
  buttonBurst: {
    enabled: boolean;
  };
  buttonSnow: {
    enabled: boolean;
    style: 'subtle' | 'fluffy';
    mode: 'manual' | 'all';
  };
  scene: {
    santa: boolean;
    snowmen: boolean;
  };
  toggleButton: {
    enabled: boolean;
    menu: boolean;
    position: ToggleButtonPosition;
    variant: 'icon' | 'pill';
    theme: 'minimal' | 'dark' | 'light' | 'festive';
    textOn: string;
    textOff: string;
  };
  schedule: { from: string; to: string } | false;
}

const IDENTIFIER_RE = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

function escapeString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function formatJsValue(value: unknown, indent = 0): string {
  if (typeof value === 'string') return `'${escapeString(value)}'`;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (value === null) return 'null';

  if (Array.isArray(value)) {
    return `[${value.map((item) => formatJsValue(item, indent)).join(', ')}]`;
  }

  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).filter(
      ([, v]) => v !== undefined,
    );
    if (entries.length === 0) return '{}';

    const allPrimitives = entries.every(
      ([, v]) => typeof v !== 'object' || v === null,
    );
    const pad = ' '.repeat(indent + 2);
    const closePad = ' '.repeat(indent);

    if (allPrimitives && entries.length <= 3) {
      const inline = entries
        .map(([k, v]) => `${IDENTIFIER_RE.test(k) ? k : `'${k}'`}: ${formatJsValue(v, indent + 2)}`)
        .join(', ');
      if (inline.length <= 58) {
        return `{ ${inline} }`;
      }
    }

    const lines = entries.map(
      ([k, v]) => `${pad}${IDENTIFIER_RE.test(k) ? k : `'${k}'`}: ${formatJsValue(v, indent + 2)},`,
    );
    return `{\n${lines.join('\n')}\n${closePad}}`;
  }

  return String(value);
}

function getPresetDefaults(preset: SnowiesPreset) {
  const p = PRESETS[preset] ?? {};
  const merge = <T extends { enabled: boolean }>(
    base: T,
    ov: boolean | Partial<T> | undefined,
  ): T => {
    if (typeof ov === 'boolean') return { ...base, enabled: ov };
    return ov ? { ...base, ...ov } : { ...base };
  };

  return {
    snow: merge(DEFAULT_CONFIG.snow, p.snow),
    lights: merge(DEFAULT_CONFIG.lights, p.lights),
    buttonBurst: merge(DEFAULT_CONFIG.buttonBurst, p.buttonBurst),
    buttonSnow: merge(DEFAULT_CONFIG.buttonSnow, p.buttonSnow),
    toggleButton: merge(DEFAULT_CONFIG.toggleButton, p.toggleButton),
  };
}

function diffModule<T extends { enabled: boolean }, D extends { enabled: boolean }>(
  current: T,
  defaults: D,
): boolean | Record<string, unknown> | undefined {
  if (!current.enabled) {
    return defaults.enabled ? false : undefined;
  }

  const diff: Record<string, unknown> = {};
  if (!defaults.enabled) {
    diff.enabled = true;
  }

  const defMap = defaults as unknown as Record<string, unknown>;
  for (const [key, val] of Object.entries(current as unknown as Record<string, unknown>)) {
    if (key === 'enabled') continue;
    if (val !== defMap[key] && val !== '') {
      diff[key] = val;
    }
  }

  return Object.keys(diff).length > 0 ? diff : undefined;
}

export function buildMinimalOptions(state: PlaygroundState): Record<string, unknown> {
  const defaults = getPresetDefaults(state.preset);
  const out: Record<string, unknown> = { preset: state.preset };

  const snowDiff = diffModule(state.snow, defaults.snow);
  if (snowDiff !== undefined) out.snow = snowDiff;

  const lightsDiff = diffModule(state.lights, defaults.lights);
  if (lightsDiff !== undefined) out.lights = lightsDiff;

  const burstDiff = diffModule(state.buttonBurst, defaults.buttonBurst);
  if (burstDiff !== undefined) out.buttonBurst = burstDiff;

  const buttonSnowDiff = diffModule(state.buttonSnow, defaults.buttonSnow);
  if (buttonSnowDiff !== undefined) out.buttonSnow = buttonSnowDiff;

  if (state.scene.santa || state.scene.snowmen) {
    out.scene = {
      ...(state.scene.santa ? { santa: true } : { santa: false }),
      ...(state.scene.snowmen ? { snowmen: true } : { snowmen: false }),
    };
  }

  const toggleCleaned = {
    enabled: state.toggleButton.enabled,
    menu: state.toggleButton.menu,
    position: state.toggleButton.position,
    variant: state.toggleButton.variant,
    theme: state.toggleButton.theme,
    textOn:
      state.toggleButton.variant === 'pill'
        ? state.toggleButton.textOn.trim().slice(0, 20) || defaults.toggleButton.textOn
        : defaults.toggleButton.textOn,
    textOff:
      state.toggleButton.variant === 'pill'
        ? state.toggleButton.textOff.trim().slice(0, 20) || defaults.toggleButton.textOff
        : defaults.toggleButton.textOff,
  };
  const toggleDiff = diffModule(toggleCleaned, defaults.toggleButton);
  if (toggleDiff !== undefined) out.toggleButton = toggleDiff;

  if (state.schedule) {
    out.schedule = { from: state.schedule.from, to: state.schedule.to };
  }

  return out;
}

export function generateEsmSnippet(state: PlaygroundState): string {
  const opts = buildMinimalOptions(state);
  const keys = Object.keys(opts);

  if (keys.length === 1 && opts.preset === 'classic') {
    return `import { createSnowies } from 'snowies';\n\ncreateSnowies({ preset: 'classic' });`;
  }

  return `import { createSnowies } from 'snowies';\n\ncreateSnowies(${formatJsValue(opts, 0)});`;
}

export function generateCdnSnippet(state: PlaygroundState): string {
  const defaults = getPresetDefaults(state.preset);
  const attrs: string[] = [`data-preset="${state.preset}"`];

  if (state.snow.enabled !== defaults.snow.enabled) {
    attrs.push(`data-snow="${state.snow.enabled}"`);
  }
  if (state.snow.enabled && state.snow.style !== defaults.snow.style) {
    attrs.push(`data-snow-style="${state.snow.style}"`);
  }
  if (state.snow.enabled && state.snow.mouseWind !== defaults.snow.mouseWind) {
    attrs.push(`data-mouse-wind="${state.snow.mouseWind}"`);
  }
  if (state.snow.enabled && state.snow.accumulate !== defaults.snow.accumulate) {
    attrs.push(`data-snow-accumulate="${state.snow.accumulate}"`);
  }
  if (state.lights.enabled !== defaults.lights.enabled) {
    attrs.push(`data-lights="${state.lights.enabled}"`);
  }
  if (state.lights.enabled && state.lights.style !== defaults.lights.style) {
    attrs.push(`data-lights-style="${state.lights.style}"`);
  }
  if (state.lights.enabled && state.lights.animation !== defaults.lights.animation) {
    attrs.push(`data-lights-animation="${state.lights.animation}"`);
  }
  if (state.lights.enabled && state.lights.interactive !== defaults.lights.interactive) {
    attrs.push(`data-lights-interactive="${state.lights.interactive}"`);
  }
  if (state.buttonBurst.enabled !== defaults.buttonBurst.enabled) {
    attrs.push(`data-burst="${state.buttonBurst.enabled}"`);
  }
  if (state.buttonSnow.enabled !== defaults.buttonSnow.enabled) {
    attrs.push(`data-button-snow="${state.buttonSnow.enabled}"`);
  }
  if (state.scene.santa) {
    attrs.push('data-santa="true"');
  }
  if (state.scene.snowmen) {
    attrs.push('data-snowmen="true"');
  }
  if (state.toggleButton.enabled !== defaults.toggleButton.enabled) {
    attrs.push(`data-toggle="${state.toggleButton.enabled}"`);
  }
  if (state.toggleButton.enabled) {
    if (state.toggleButton.menu !== defaults.toggleButton.menu) {
      attrs.push(`data-toggle-menu="${state.toggleButton.menu}"`);
    }
    if (state.toggleButton.position !== defaults.toggleButton.position) {
      attrs.push(`data-toggle-position="${state.toggleButton.position}"`);
    }
    if (state.toggleButton.variant === 'pill') {
      const textOn = state.toggleButton.textOn.trim().slice(0, 20);
      const textOff = state.toggleButton.textOff.trim().slice(0, 20);
      if (textOn && textOn !== defaults.toggleButton.textOn) {
        attrs.push(`data-text-on="${textOn.replace(/"/g, '&quot;')}"`);
      }
      if (textOff && textOff !== defaults.toggleButton.textOff) {
        attrs.push(`data-text-off="${textOff.replace(/"/g, '&quot;')}"`);
      }
    }
  }
  if (state.schedule) {
    attrs.push(`data-from="${state.schedule.from}"`, `data-to="${state.schedule.to}"`);
  }

  return `<script\n  src="https://unpkg.com/snowies"\n  ${attrs.join('\n  ')}\n  defer\n></script>`;
}

export function generateAiPrompt(state: PlaygroundState, lang: PlaygroundLang): string {
  const esm = generateEsmSnippet(state);
  const hasCustomText =
    state.toggleButton.textOn.trim() !== '' &&
    state.toggleButton.textOn.trim() !== DEFAULT_CONFIG.toggleButton.textOn;

  if (lang === 'es') {
    const steps: string[] = [
      'Instala y configura el paquete `snowies` en este proyecto:',
      '',
      '1. Instala la dependencia con el gestor de paquetes del proyecto (`npm install snowies`, `pnpm add snowies` o `bun add snowies`).',
      '2. Detecta el framework del proyecto (Vue, Nuxt, React, Next.js, Astro, Laravel/Inertia o HTML) e inicializa `createSnowies(...)` únicamente en el cliente (por ejemplo dentro de `onMounted` o `useEffect`), llamando a `snowies.destroy()` al desmontar.',
      '3. Usa esta configuración:',
      '',
      '```ts',
      esm,
      '```',
    ];

    let stepNum = 4;
    if (state.buttonSnow.enabled) {
      if (state.buttonSnow.mode === 'manual') {
        steps.push(
          `${stepNum}. Agrega el atributo \`data-snowies-snow\` únicamente a los botones CTA principales (no a iconos ni botones pequeños).`,
        );
      } else {
        steps.push(
          `${stepNum}. Como \`buttonSnow.mode\` está en \`'all'\`, agrega \`data-snowies-ignore\` a botones pequeños, iconos o controles de navegación donde no quieras nieve encima.`,
        );
      }
      stepNum++;
    }

    if (state.toggleButton.enabled && !hasCustomText) {
      steps.push(
        `${stepNum}. Si mi proyecto está en español (o pt/fr/de), importa el locale desde \`snowies/locales/es\` (o \`pt\`, \`fr\`, \`de\`) y pásalo en \`labels\`. Si es multi-idioma, actualiza con \`snowies.update({ labels })\` al cambiar de idioma.`,
      );
    } else if (state.toggleButton.enabled) {
      steps.push(
        `${stepNum}. Mantén los textos personalizados configurados en \`toggleButton\` y, si necesitas traducir el menú de clic derecho, pasa \`labels\` (o importa \`snowies/locales/es\`).`,
      );
    }

    return steps.join('\n');
  }

  const steps: string[] = [
    'Install and configure the `snowies` package in this project:',
    '',
    '1. Install the package using this project\'s package manager (`npm install snowies`, `pnpm add snowies`, or `bun add snowies`).',
    '2. Detect the project framework (React, Next.js, Vue, Nuxt, Astro, Laravel/Inertia, or vanilla HTML) and initialize `createSnowies(...)` client-side only (e.g. inside `useEffect` or `onMounted`), calling `snowies.destroy()` on unmount.',
    '3. Use this configuration:',
    '',
    '```ts',
    esm,
    '```',
  ];

  let stepNum = 4;
  if (state.buttonSnow.enabled) {
    if (state.buttonSnow.mode === 'manual') {
      steps.push(
        `${stepNum}. Add the \`data-snowies-snow\` attribute only to primary CTA buttons (avoid icon or tiny utility buttons).`,
      );
    } else {
      steps.push(
        `${stepNum}. Since \`buttonSnow.mode\` is set to \`'all'\`, add \`data-snowies-ignore\` to icon buttons, close buttons, or small UI controls where snow should not appear.`,
      );
    }
    stepNum++;
  }

  if (state.toggleButton.enabled && !hasCustomText) {
    steps.push(
      `${stepNum}. If the app is in Spanish, Portuguese, French, or German, import the tree-shakeable locale from \`snowies/locales/es\` (or \`pt\`, \`fr\`, \`de\`) and pass it to \`labels\`. For multi-language apps, call \`snowies.update({ labels })\` when the language changes.`,
    );
  } else if (state.toggleButton.enabled) {
    steps.push(
      `${stepNum}. Keep the custom \`toggleButton\` labels above and optionally pass \`labels\` (or a built-in locale from \`snowies/locales/*\`) to localize the right-click menu.`,
    );
  }

  return steps.join('\n');
}
