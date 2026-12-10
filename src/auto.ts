import { createSnowies } from './core';
import type {
  LightsAnimation,
  LightsStyle,
  SnowStyle,
  SnowiesController,
  SnowiesOptions,
  SnowiesPreset,
  ToggleButtonPosition,
} from './types';

function parseBoolAttr(val: string | null): boolean | undefined {
  if (val === null) return undefined;
  if (val === '' || val === 'true' || val === '1') return true;
  if (val === 'false' || val === '0') return false;
  return undefined;
}

const VALID_POSITIONS: ReadonlySet<string> = new Set([
  'bottom-right',
  'bottom-left',
  'top-right',
  'top-left',
]);

const VALID_ANIMATIONS: ReadonlySet<string> = new Set(['twinkle', 'wave', 'steady']);
const VALID_LIGHT_STYLES: ReadonlySet<string> = new Set(['classic', 'minimal']);
const VALID_SNOW_STYLES: ReadonlySet<string> = new Set(['classic', 'fine', 'crystals', 'shimmer']);

export function autoInitFromScript(script?: HTMLScriptElement | null): SnowiesController | null {
  if (typeof document === 'undefined') return null;

  const el =
    script ??
    (document.currentScript as HTMLScriptElement | null) ??
    document.querySelector<HTMLScriptElement>('script[data-snowies], script[data-preset]');

  if (!el) return null;
  if (parseBoolAttr(el.getAttribute('data-manual')) === true) return null;

  const options: SnowiesOptions = {};
  const preset = el.getAttribute('data-preset') as SnowiesPreset | null;
  if (preset) options.preset = preset;

  const snow = parseBoolAttr(el.getAttribute('data-snow'));
  const snowStyle = el.getAttribute('data-snow-style');
  const mouseWind = parseBoolAttr(el.getAttribute('data-mouse-wind'));
  const snowAccumulate = parseBoolAttr(el.getAttribute('data-snow-accumulate'));
  if (
    snow !== undefined ||
    mouseWind !== undefined ||
    snowAccumulate !== undefined ||
    (snowStyle && VALID_SNOW_STYLES.has(snowStyle))
  ) {
    options.snow = {
      ...(snow !== undefined ? { enabled: snow } : {}),
      ...(mouseWind !== undefined ? { mouseWind } : {}),
      ...(snowAccumulate !== undefined ? { accumulate: snowAccumulate } : {}),
      ...(snowStyle && VALID_SNOW_STYLES.has(snowStyle)
        ? { style: snowStyle as SnowStyle }
        : {}),
    };
  }

  const lights = parseBoolAttr(el.getAttribute('data-lights'));
  const lightsAnim = el.getAttribute('data-lights-animation');
  const lightsStyle = el.getAttribute('data-lights-style');
  const lightsInteractive = parseBoolAttr(el.getAttribute('data-lights-interactive'));
  if (
    lights !== undefined ||
    lightsInteractive !== undefined ||
    (lightsAnim && VALID_ANIMATIONS.has(lightsAnim)) ||
    (lightsStyle && VALID_LIGHT_STYLES.has(lightsStyle))
  ) {
    options.lights = {
      ...(lights !== undefined ? { enabled: lights } : {}),
      ...(lightsInteractive !== undefined ? { interactive: lightsInteractive } : {}),
      ...(lightsAnim && VALID_ANIMATIONS.has(lightsAnim)
        ? { animation: lightsAnim as LightsAnimation }
        : {}),
      ...(lightsStyle && VALID_LIGHT_STYLES.has(lightsStyle)
        ? { style: lightsStyle as LightsStyle }
        : {}),
    };
  }

  const burst = parseBoolAttr(el.getAttribute('data-burst'));
  if (burst !== undefined) options.buttonBurst = burst;

  const buttonSnow = parseBoolAttr(el.getAttribute('data-button-snow'));
  if (buttonSnow !== undefined) options.buttonSnow = buttonSnow;

  const santa = parseBoolAttr(el.getAttribute('data-santa'));
  const snowmen = parseBoolAttr(el.getAttribute('data-snowmen'));
  if (santa !== undefined || snowmen !== undefined) {
    options.scene = {
      enabled: Boolean(santa || snowmen),
      santa: santa ?? false,
      snowmen: snowmen ?? false,
    };
  }

  const toggle = parseBoolAttr(el.getAttribute('data-toggle'));
  const toggleMenu = parseBoolAttr(el.getAttribute('data-toggle-menu'));
  const togglePos = el.getAttribute('data-toggle-position');
  const textOn = el.getAttribute('data-text-on');
  const textOff = el.getAttribute('data-text-off');
  if (
    toggle !== undefined ||
    toggleMenu !== undefined ||
    (togglePos && VALID_POSITIONS.has(togglePos)) ||
    textOn ||
    textOff
  ) {
    options.toggleButton = {
      ...(toggle !== undefined ? { enabled: toggle } : {}),
      ...(toggleMenu !== undefined ? { menu: toggleMenu } : {}),
      ...(togglePos && VALID_POSITIONS.has(togglePos)
        ? { position: togglePos as ToggleButtonPosition }
        : {}),
      ...(textOn ? { textOn } : {}),
      ...(textOff ? { textOff } : {}),
    };
  }

  const from = el.getAttribute('data-from');
  const to = el.getAttribute('data-to');
  if (from && to) {
    options.schedule = { from, to };
  }

  return createSnowies(options);
}

if (typeof document !== 'undefined') {
  const run = () => {
    autoInitFromScript();
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run, { once: true });
  } else {
    run();
  }
}
