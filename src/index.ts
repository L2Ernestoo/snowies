export { createSnowies } from './core';
export { DEFAULT_CONFIG, PRESETS } from './presets';
export { isWithinSchedule } from './utils/schedule';

// Tree-shakeable standalone modules
export { createSnow, type SnowModule } from './modules/snow';
export { createLights, type LightsModule } from './modules/lights';
export { createButtonBurst, type ButtonBurstModule } from './modules/buttonBurst';
export { createButtonSnow, type ButtonSnowModule } from './modules/buttonSnow';
export {
  createToggleButton,
  type ToggleMenuCallbacks,
  type ToggleModule,
} from './modules/toggle';

// Types
export type {
  BulbColor,
  ButtonBurstOptions,
  ButtonSnowMode,
  ButtonSnowOptions,
  ButtonSnowStyle,
  LightsAnimation,
  LightsOptions,
  LightsPalette,
  ResolvedSnowiesConfig,
  ScheduleOptions,
  SnowContrasting,
  SnowDensity,
  SnowOptions,
  SnowiesController,
  SnowiesOptions,
  SnowiesPreset,
  SnowiesState,
  ToggleButtonOptions,
  ToggleButtonPosition,
  ToggleButtonStyle,
} from './types';
