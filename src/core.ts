import { createButtonBurst, type ButtonBurstModule } from './modules/buttonBurst';
import { createButtonSnow, type ButtonSnowModule } from './modules/buttonSnow';
import { createLights, type LightsModule } from './modules/lights';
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
import { readPersistedEnabled, writePersistedEnabled } from './utils/storage';

export function createSnowies(options: SnowiesOptions = {}): SnowiesController {
  let config: ResolvedSnowiesConfig = resolveConfig(options);
  let destroyed = false;

  let reducedMotion = prefersReducedMotion();
  let userOverride: boolean | null = config.toggleButton.persist
    ? readPersistedEnabled(config.toggleButton.storageKey)
    : null;

  let snowMod: SnowModule | null = null;
  let lightsMod: LightsModule | null = null;
  let burstMod: ButtonBurstModule | null = null;
  let buttonSnowMod: ButtonSnowModule | null = null;
  let toggleMod: ToggleModule | null = null;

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
      config,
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
  };

  const destroyToggle = () => {
    toggleMod?.destroy();
    toggleMod = null;
  };

  const sync = (notify = true) => {
    if (destroyed) return;
    const state = computeState();

    destroyEffects();
    if (state.active) {
      if (config.snow.enabled) snowMod = createSnow(config.snow);
      if (config.lights.enabled) lightsMod = createLights(config.lights);
      if (config.buttonBurst.enabled) burstMod = createButtonBurst(config.buttonBurst);
      if (config.buttonSnow.enabled) buttonSnowMod = createButtonSnow(config.buttonSnow);
    }

    const shouldShowToggle = state.inSchedule && config.enabled && config.toggleButton.enabled;
    destroyToggle();
    if (shouldShowToggle) {
      toggleMod = createToggleButton(config.toggleButton, state.active, () => {
        controller.toggle();
      });
    }

    if (notify && config.onChange) {
      config.onChange(state);
    }
  };

  const unsubMotion = subscribeReducedMotion((isReduced) => {
    reducedMotion = isReduced;
    if (userOverride === null) {
      sync(true);
    }
  });

  const controller: SnowiesController = {
    enable() {
      if (destroyed) return;
      userOverride = true;
      if (config.toggleButton.persist) {
        writePersistedEnabled(config.toggleButton.storageKey, true);
      }
      sync(true);
    },

    disable() {
      if (destroyed) return;
      userOverride = false;
      if (config.toggleButton.persist) {
        writePersistedEnabled(config.toggleButton.storageKey, false);
      }
      sync(true);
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
        const temp = createButtonBurst(config.buttonBurst);
        temp.trigger(target);
        window.setTimeout(() => temp.destroy(), 1500);
      }
    },

    update(nextOptions) {
      if (destroyed) return;
      config = resolveConfig(nextOptions, config);
      sync(true);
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

  sync(false);
  return controller;
}
