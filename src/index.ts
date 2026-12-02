export { createSnowies } from './core';
export { DEFAULT_CONFIG, PRESETS } from './presets';
export { isWithinSchedule } from './utils/schedule';
export { getMessages, MESSAGES, resolveLocale, type SnowiesMessages } from './utils/i18n';

// Tree-shakeable standalone modules
export { createSnow, type SnowModule } from './modules/snow';
export { createLights, type LightsModule } from './modules/lights';
export { createButtonBurst, type ButtonBurstModule } from './modules/buttonBurst';
export { createButtonSnow, type ButtonSnowModule } from './modules/buttonSnow';
export { createToggleButton, type ToggleModule } from './modules/toggle';

// Types
export type {
  BulbColor,
  ButtonBurstOptions,
  ButtonSnowMode,
  ButtonSnowOptions,
  ButtonSnowStyle,
  LightsOptions,
  LightsPalette,
  ResolvedLocale,
  ResolvedSnowiesConfig,
  ScheduleOptions,
  SnowDensity,
  SnowOptions,
  SnowiesController,
  SnowiesLocale,
  SnowiesOptions,
  SnowiesPreset,
  SnowiesState,
  ToggleButtonOptions,
  ToggleButtonStyle,
} from './types';
