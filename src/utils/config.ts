import { DEFAULT_CONFIG, PRESETS } from '../presets';
import type { ResolvedSnowiesConfig, SnowiesOptions, SnowiesPreset } from '../types';
import { MESSAGES, resolveLocale } from './i18n';

function mergeFeature<T extends { enabled: boolean }>(
  base: T,
  presetOverride: boolean | Partial<T> | undefined,
  userOverride: boolean | Partial<T> | undefined,
): T {
  let result = { ...base };

  if (typeof presetOverride === 'boolean') {
    result.enabled = presetOverride;
  } else if (presetOverride) {
    result = { ...result, ...presetOverride };
  }

  if (typeof userOverride === 'boolean') {
    result.enabled = userOverride;
  } else if (userOverride) {
    result = { ...result, ...userOverride };
  }

  return result;
}

export function resolveConfig(
  options: SnowiesOptions = {},
  previous?: ResolvedSnowiesConfig,
): ResolvedSnowiesConfig {
  const presetName: SnowiesPreset =
    options.preset ?? previous?.preset ?? DEFAULT_CONFIG.preset;
  const presetDef = options.preset
    ? (PRESETS[presetName] ?? {})
    : previous
      ? {}
      : (PRESETS[presetName] ?? {});
  const base = previous && !options.preset ? previous : DEFAULT_CONFIG;

  const locale = resolveLocale(options.locale ?? previous?.locale ?? 'auto');
  const msg = MESSAGES[locale];
  const localeChanged = !previous || options.locale !== undefined || options.preset !== undefined;

  const lights = mergeFeature(base.lights, presetDef.lights, options.lights);
  const userLights = typeof options.lights === 'object' ? options.lights : undefined;
  if (localeChanged && !userLights?.ariaLabel) {
    lights.ariaLabel = msg.lightsAriaLabel;
  }

  const toggleButton = mergeFeature(base.toggleButton, presetDef.toggleButton, options.toggleButton);
  const userToggle = typeof options.toggleButton === 'object' ? options.toggleButton : undefined;
  if (localeChanged) {
    if (!userToggle?.labelOn) toggleButton.labelOn = msg.toggleLabelOn;
    if (!userToggle?.labelOff) toggleButton.labelOff = msg.toggleLabelOff;
    if (!userToggle?.textOn) toggleButton.textOn = msg.toggleTextOn;
    if (!userToggle?.textOff) toggleButton.textOff = msg.toggleTextOff;
  }

  if (userToggle?.style && base.toggleButton.style) {
    toggleButton.style = { ...base.toggleButton.style, ...userToggle.style };
  }

  return {
    preset: presetName,
    locale,
    enabled: options.enabled ?? base.enabled,
    respectReducedMotion: options.respectReducedMotion ?? base.respectReducedMotion,
    schedule: options.schedule !== undefined ? options.schedule : base.schedule,
    snow: mergeFeature(base.snow, presetDef.snow, options.snow),
    lights,
    buttonBurst: mergeFeature(base.buttonBurst, presetDef.buttonBurst, options.buttonBurst),
    buttonSnow: mergeFeature(base.buttonSnow, presetDef.buttonSnow, options.buttonSnow),
    toggleButton,
    onChange: options.onChange ?? base.onChange,
  };
}
