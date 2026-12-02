import { DEFAULT_CONFIG, PRESETS } from '../presets';
import type { ResolvedSnowiesConfig, SnowiesOptions, SnowiesPreset } from '../types';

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
  const presetDef = options.preset ? (PRESETS[presetName] ?? {}) : previous ? {} : (PRESETS[presetName] ?? {});
  const base = previous && !options.preset ? previous : DEFAULT_CONFIG;

  return {
    preset: presetName,
    enabled: options.enabled ?? base.enabled,
    respectReducedMotion: options.respectReducedMotion ?? base.respectReducedMotion,
    schedule: options.schedule !== undefined ? options.schedule : base.schedule,
    snow: mergeFeature(base.snow, presetDef.snow, options.snow),
    lights: mergeFeature(base.lights, presetDef.lights, options.lights),
    buttonBurst: mergeFeature(base.buttonBurst, presetDef.buttonBurst, options.buttonBurst),
    garland: mergeFeature(base.garland, presetDef.garland, options.garland),
    toggleButton: mergeFeature(base.toggleButton, presetDef.toggleButton, options.toggleButton),
    onChange: options.onChange ?? base.onChange,
  };
}
