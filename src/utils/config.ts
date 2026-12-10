import { DEFAULT_CONFIG, DEFAULT_LABELS, PRESETS } from '../presets';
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
  const presetDef = options.preset
    ? (PRESETS[presetName] ?? {})
    : previous
      ? {}
      : (PRESETS[presetName] ?? {});
  const base = previous && !options.preset ? previous : DEFAULT_CONFIG;

  const hasLabelsProp = 'labels' in options;
  const labels = hasLabelsProp
    ? { ...DEFAULT_LABELS, ...(options.labels ?? {}) }
    : { ...(previous?.labels ?? DEFAULT_LABELS) };

  const toggleButton = mergeFeature(base.toggleButton, presetDef.toggleButton, options.toggleButton);
  const userToggle = typeof options.toggleButton === 'object' ? options.toggleButton : undefined;

  if (hasLabelsProp || !previous) {
    if (!userToggle?.labelOn) toggleButton.labelOn = labels.toggleLabelOn;
    if (!userToggle?.labelOff) toggleButton.labelOff = labels.toggleLabelOff;
    if (!userToggle?.textOn) toggleButton.textOn = labels.toggleTextOn;
    if (!userToggle?.textOff) toggleButton.textOff = labels.toggleTextOff;
  }

  if (userToggle?.style && base.toggleButton.style) {
    toggleButton.style = { ...base.toggleButton.style, ...userToggle.style };
  }

  const scene = mergeFeature(base.scene, presetDef.scene, options.scene);
  if (
    typeof options.scene === 'object' &&
    options.scene !== null &&
    options.scene.enabled === undefined &&
    (options.scene.santa || options.scene.snowmen)
  ) {
    scene.enabled = true;
  }

  return {
    preset: presetName,
    labels,
    enabled: options.enabled ?? base.enabled,
    respectReducedMotion: options.respectReducedMotion ?? base.respectReducedMotion,
    schedule: options.schedule !== undefined ? options.schedule : base.schedule,
    snow: mergeFeature(base.snow, presetDef.snow, options.snow),
    lights: mergeFeature(base.lights, presetDef.lights, options.lights),
    buttonBurst: mergeFeature(base.buttonBurst, presetDef.buttonBurst, options.buttonBurst),
    buttonSnow: mergeFeature(base.buttonSnow, presetDef.buttonSnow, options.buttonSnow),
    scene,
    toggleButton,
    onChange: options.onChange ?? base.onChange,
  };
}
