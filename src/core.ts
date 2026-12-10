import { createButtonBurst, type ButtonBurstModule } from './modules/buttonBurst';
import { createButtonSnow, type ButtonSnowModule } from './modules/buttonSnow';
import { createLights, type LightsModule } from './modules/lights';
import { createScene, type SceneModule } from './modules/scene';
import { createSnow, type SnowModule } from './modules/snow';
import { createToggleButton, type ToggleModule } from './modules/toggle';
import type {
  ResolvedSnowiesConfig,
  SnowiesController,
  SnowiesOptions,
  SnowiesState,
} from './types';
import { resolveConfig } from './utils/config';
import { prefersReducedMotion, subscribeReducedMotion } from './utils/motion';
import { isWithinSchedule } from './utils/schedule';
import {
  readPersistedEnabled,
  readPersistedPrefs,
  writePersistedEnabled,
  writePersistedPrefs,
  type UserPreferences,
} from './utils/storage';

function applyUserPrefs(
  base: ResolvedSnowiesConfig,
  prefs: UserPreferences | null,
): ResolvedSnowiesConfig {
  if (!prefs) return base;
  return {
    ...base,
    snow: {
      ...base.snow,
      ...(prefs.snowEnabled !== undefined ? { enabled: prefs.snowEnabled } : {}),
      ...(prefs.snowStyle !== undefined ? { style: prefs.snowStyle } : {}),
      ...(prefs.snowDensity !== undefined ? { density: prefs.snowDensity } : {}),
      ...(prefs.snowAccumulate !== undefined ? { accumulate: prefs.snowAccumulate } : {}),
    },
    lights: {
      ...base.lights,
      ...(prefs.lightsEnabled !== undefined ? { enabled: prefs.lightsEnabled } : {}),
      ...(prefs.lightsStyle !== undefined ? { style: prefs.lightsStyle } : {}),
      ...(prefs.lightsAnimation !== undefined ? { animation: prefs.lightsAnimation } : {}),
      ...(prefs.lightsPalette !== undefined ? { palette: prefs.lightsPalette } : {}),
    },
    buttonBurst: {
      ...base.buttonBurst,
      ...(prefs.buttonBurstEnabled !== undefined ? { enabled: prefs.buttonBurstEnabled } : {}),
    },
    buttonSnow: {
      ...base.buttonSnow,
      ...(prefs.buttonSnowEnabled !== undefined ? { enabled: prefs.buttonSnowEnabled } : {}),
      ...(prefs.buttonSnowStyle !== undefined ? { style: prefs.buttonSnowStyle } : {}),
    },
    scene: (() => {
      const santa = prefs.sceneSanta !== undefined ? prefs.sceneSanta : base.scene.enabled && base.scene.santa;
      const snowmen =
        prefs.sceneSnowmen !== undefined ? prefs.sceneSnowmen : base.scene.enabled && base.scene.snowmen;
      return {
        ...base.scene,
        enabled: santa || snowmen,
        santa,
        snowmen,
      };
    })(),
  };
}

export function createSnowies(options: SnowiesOptions = {}): SnowiesController {
  let config: ResolvedSnowiesConfig = resolveConfig(options);
  let destroyed = false;

  let reducedMotion = prefersReducedMotion();
  let userOverride: boolean | null = config.toggleButton.persist
    ? readPersistedEnabled(config.toggleButton.storageKey)
    : null;
  let userPrefs: UserPreferences | null = config.toggleButton.persist
    ? readPersistedPrefs(config.toggleButton.storageKey)
    : null;

  let snowMod: SnowModule | null = null;
  let lightsMod: LightsModule | null = null;
  let burstMod: ButtonBurstModule | null = null;
  let buttonSnowMod: ButtonSnowModule | null = null;
  let sceneMod: SceneModule | null = null;
  let toggleMod: ToggleModule | null = null;
  let toggleKey = '';

  const getEffectiveConfig = (): ResolvedSnowiesConfig => applyUserPrefs(config, userPrefs);

  const computeState = (): SnowiesState => {
    const inSchedule = isWithinSchedule(config.schedule);
    let active = false;

    if (inSchedule && config.enabled) {
      if (userOverride !== null) {
        active = userOverride;
      } else if (config.respectReducedMotion && reducedMotion) {
        active = false;
      } else {
        active = true;
      }
    }

    return {
      active,
      inSchedule,
      reducedMotion,
      userDisabled: userOverride === false,
      config: getEffectiveConfig(),
    };
  };

  const destroyEffects = () => {
    snowMod?.destroy();
    snowMod = null;
    lightsMod?.destroy();
    lightsMod = null;
    burstMod?.destroy();
    burstMod = null;
    buttonSnowMod?.destroy();
    buttonSnowMod = null;
    sceneMod?.destroy();
    sceneMod = null;
  };

  const destroyToggle = () => {
    toggleMod?.destroy();
    toggleMod = null;
    toggleKey = '';
  };

  const patchUserPrefs = (patch: UserPreferences) => {
    if (destroyed) return;
    userPrefs = { ...(userPrefs ?? {}), ...patch };

    // If user explicitly enabled a feature via menu while globally OFF, turn effects ON
    const turnedSomethingOn =
      patch.snowEnabled === true ||
      patch.lightsEnabled === true ||
      patch.buttonBurstEnabled === true ||
      patch.buttonSnowEnabled === true ||
      patch.sceneSanta === true ||
      patch.sceneSnowmen === true;

    if (turnedSomethingOn && !computeState().active) {
      userOverride = true;
      if (config.toggleButton.persist) {
        writePersistedEnabled(config.toggleButton.storageKey, true);
      }
    }

    if (config.toggleButton.persist) {
      writePersistedPrefs(config.toggleButton.storageKey, userPrefs);
    }
    sync(true, false);
  };

  const resetUserPrefs = () => {
    if (destroyed) return;
    userPrefs = null;
    userOverride = true;
    if (config.toggleButton.persist) {
      writePersistedPrefs(config.toggleButton.storageKey, null);
      writePersistedEnabled(config.toggleButton.storageKey, true);
    }
    sync(true, false);
  };

  const sync = (notify = true, rebuildToggle = true) => {
    if (destroyed) return;
    const state = computeState();
    const effective = state.config;

    destroyEffects();
    if (state.active) {
      if (effective.snow.enabled) snowMod = createSnow(effective.snow);
      if (effective.lights.enabled) lightsMod = createLights(effective.lights);
      if (effective.buttonBurst.enabled) burstMod = createButtonBurst(effective.buttonBurst);
      if (effective.buttonSnow.enabled) buttonSnowMod = createButtonSnow(effective.buttonSnow);
      if (effective.scene.enabled) sceneMod = createScene(effective.scene);
    }

    const shouldShowToggle = state.inSchedule && config.enabled && config.toggleButton.enabled;
    const nextToggleKey = shouldShowToggle
      ? JSON.stringify({ t: config.toggleButton, l: config.labels })
      : '';

    if (!shouldShowToggle) {
      destroyToggle();
    } else if (!toggleMod || (rebuildToggle && nextToggleKey !== toggleKey)) {
      destroyToggle();
      toggleKey = nextToggleKey;
      toggleMod = createToggleButton(config.toggleButton, state.active, effective, {
        onToggle: () => controller.toggle(),
        onPatchPrefs: patchUserPrefs,
        onResetPrefs: resetUserPrefs,
      });
    } else {
      toggleMod.updateState(state.active, effective);
    }

    if (notify && config.onChange) {
      config.onChange(state);
    }
  };

  const unsubMotion = subscribeReducedMotion((isReduced) => {
    reducedMotion = isReduced;
    if (userOverride === null) {
      sync(true, false);
    }
  });

  const controller: SnowiesController = {
    enable() {
      if (destroyed) return;
      userOverride = true;
      if (config.toggleButton.persist) {
        writePersistedEnabled(config.toggleButton.storageKey, true);
      }
      sync(true, false);
    },

    disable() {
      if (destroyed) return;
      userOverride = false;
      if (config.toggleButton.persist) {
        writePersistedEnabled(config.toggleButton.storageKey, false);
      }
      sync(true, false);
    },

    toggle() {
      const next = !computeState().active;
      if (next) this.enable();
      else this.disable();
      return computeState().active;
    },

    burst(target) {
      if (destroyed) return;
      if (burstMod) {
        burstMod.trigger(target);
      } else {
        const temp = createButtonBurst(getEffectiveConfig().buttonBurst);
        temp.trigger(target);
        window.setTimeout(() => temp.destroy(), 1500);
      }
    },

    update(nextOptions) {
      if (destroyed) return;
      config = resolveConfig(nextOptions, config);
      // Clear local menu overrides when the host app explicitly updates config
      userPrefs = null;
      sync(true, true);
    },

    getState() {
      return computeState();
    },

    destroy() {
      if (destroyed) return;
      destroyed = true;
      unsubMotion();
      destroyEffects();
      destroyToggle();
    },
  };

  sync(false, true);
  return controller;
}
