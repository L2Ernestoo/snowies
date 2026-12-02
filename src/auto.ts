import { createSnowies } from './core';
import type { SnowiesController, SnowiesOptions, SnowiesPreset } from './types';

function parseBoolAttr(val: string | null): boolean | undefined {
  if (val === null) return undefined;
  if (val === '' || val === 'true' || val === '1') return true;
  if (val === 'false' || val === '0') return false;
  return undefined;
}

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

  const locale = el.getAttribute('data-locale');
  if (locale === 'es' || locale === 'en' || locale === 'auto') {
    options.locale = locale;
  }

  const snow = parseBoolAttr(el.getAttribute('data-snow'));
  if (snow !== undefined) options.snow = snow;

  const lights = parseBoolAttr(el.getAttribute('data-lights'));
  if (lights !== undefined) options.lights = lights;

  const burst = parseBoolAttr(el.getAttribute('data-burst'));
  if (burst !== undefined) options.buttonBurst = burst;

  const buttonSnow = parseBoolAttr(el.getAttribute('data-button-snow'));
  if (buttonSnow !== undefined) options.buttonSnow = buttonSnow;

  const toggle = parseBoolAttr(el.getAttribute('data-toggle'));
  if (toggle !== undefined) options.toggleButton = toggle;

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
