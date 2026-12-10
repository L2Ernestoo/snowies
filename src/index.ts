export { createSnowies } from './core';
export { DEFAULT_CONFIG, DEFAULT_LABELS, PRESETS } from './presets';
export { isWithinSchedule } from './utils/schedule';

// Tree-shakeable standalone modules
export { createSnow, type SnowModule } from './modules/snow';
export { createLights, type LightsModule } from './modules/lights';
export { createButtonBurst, type ButtonBurstModule } from './modules/buttonBurst';
export { createButtonSnow, type ButtonSnowModule } from './modules/buttonSnow';
export { createScene, type SceneModule } from './modules/scene';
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
  LightsStyle,
  ResolvedSnowiesConfig,
  SceneOptions,
  ScheduleOptions,
  SnowContrasting,
  SnowDensity,
  SnowOptions,
  SnowStyle,
  SnowiesController,
  SnowiesLabels,
  SnowiesOptions,
  SnowiesPreset,
  SnowiesState,
  ToggleButtonOptions,
  ToggleButtonPosition,
  ToggleButtonStyle,
} from './types';
