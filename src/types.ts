export type SnowiesPreset =
  | 'classic'
  | 'minimal'
  | 'festive'
  | 'light'
  | 'lights-only'
  | 'snow-only';

export type SnowDensity = 'light' | 'medium' | 'heavy' | number;
export type SnowContrasting = boolean | 'auto';
export type SnowStyle = 'classic' | 'fine' | 'crystals' | 'shimmer';

export interface BulbColor {
  color: string;
  core: string;
}

export type LightsPalette = 'classic' | 'warm' | 'ice' | BulbColor[];
export type LightsAnimation = 'twinkle' | 'wave' | 'steady';
export type LightsStyle = 'classic' | 'minimal';

export interface SnowOptions {
  enabled: boolean;
  /** Visual snow style: 'classic' (bokeh), 'fine' (delicate dust), 'crystals' (rotating 6-point), 'shimmer' (sparkling). Default: 'classic'. */
  style: SnowStyle;
  /** Number of flakes or named density preset. Default: 'medium' (90 desktop / 48 mobile). */
  density: SnowDensity;
  /**
   * Ice-blue flakes with soft blue glow for light/white backgrounds.
   * Use 'auto' to detect the page background color automatically. Default: 'auto'.
   */
  contrasting: SnowContrasting;
  /** Fall speed multiplier. Default: 1. */
  speed: number;
  /** Gentle horizontal wind drift. Default: true. */
  wind: boolean;
  /** Subtle breeze reacting to pointer movement. Default: true. */
  mouseWind: boolean;
  /** Accumulate organic snow drifts along the bottom edge of the viewport with interactive mouse sweep. Default: false. */
  accumulate: boolean;
  /** Maximum height in px of the accumulated bottom snow bank. Default: 36. */
  maxPileHeight: number;
  /** CSS z-index for the snow canvas. Default: 9990. */
  zIndex: number;
}

export interface LightsOptions {
  enabled: boolean;
  /** Positioning mode for the light strip. Default: 'fixed'. */
  position: 'fixed' | 'sticky' | 'inline';
  /** Background style behind the wire & bulbs. Default: 'transparent'. */
  backdrop: 'pine' | 'transparent' | 'dark';
  /** Number of bulbs on desktop (automatically reduced on small screens). Default: 32. */
  bulbs: number;
  /** Bulb color palette. Default: 'classic'. */
  palette: LightsPalette;
  /** Visual style: hanging vintage bulbs ('classic') or slim top-edge sparkling micro-LEDs ('minimal'). Default: 'classic'. */
  style: LightsStyle;
  /** Glow animation style. Default: 'twinkle'. */
  animation: LightsAnimation;
  /** Hover neighbor highlight and click celebration glow. Default: true. */
  interactive: boolean;
  /** Add top padding to document.body when fixed so lights don't cover a top bar. Default: false. */
  pushBody: boolean;
  /** CSS z-index. Default: 9995. */
  zIndex: number;
  /** Accessible label for the interactive lights strip. */
  ariaLabel: string;
  /** Optional target element or selector to mount into (defaults to document.body). */
  container?: HTMLElement | string | null;
}

export interface ButtonBurstOptions {
  enabled: boolean;
  /** CSS selector matched on click via event delegation. Default: 'button, [role="button"], [data-snowies-burst]'. */
  selector: string;
  /** Particles per click burst. Default: 48. */
  particles: number;
  /** Include SVG crystal shapes among snow dots. Default: true. */
  crystals: boolean;
  /** CSS z-index for the burst overlay. Default: 9998. */
  zIndex: number;
}

export type ButtonSnowMode = 'manual' | 'all';
export type ButtonSnowStyle = 'subtle' | 'fluffy';

export interface ButtonSnowOptions {
  enabled: boolean;
  /**
   * 'manual' (default): applies only to elements matching selector (e.g. data-snowies-snow).
   * 'all': applies to all standard buttons unless marked with data-snowies-ignore.
   */
  mode: ButtonSnowMode;
  /** Visual look of the snow resting on top of buttons. Default: 'subtle'. */
  style: ButtonSnowStyle;
  /** CSS selector used when mode is 'manual'. Default: '[data-snowies-snow], [data-snowies-btn], .snowies-snow'. */
  selector: string;
}

export interface SceneOptions {
  enabled: boolean;
  /** Animated Santa & reindeer sleigh gliding across the top of the viewport. Default: true when scene is enabled. */
  santa: boolean;
  /** Seconds between Santa sleigh passes. Default: 28. */
  santaInterval: number;
  /** Minimalist animated snowmen resting along the bottom edge. Default: true when scene is enabled. */
  snowmen: boolean;
  /** CSS z-index for the scene overlay. Default: 9991. */
  zIndex: number;
}

export interface ToggleButtonStyle {
  background?: string;
  backgroundOff?: string;
  color?: string;
  borderColor?: string;
  accentColor?: string;
  borderRadius?: string;
}

export type ToggleButtonPosition = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';

export interface ToggleButtonOptions {
  enabled: boolean;
  /** Floating corner position. Default: 'bottom-right'. */
  position: ToggleButtonPosition;
  /** Discreet icon-only button or labeled pill. Default: 'icon'. */
  variant: 'icon' | 'pill';
  /** Button scale. Default: 'sm'. */
  size: 'sm' | 'md';
  /** Visual preset for the floating button. Default: 'minimal'. */
  theme: 'minimal' | 'dark' | 'light' | 'festive';
  /** Distance from viewport edge in px. Default: 16. */
  offset: number;
  /** Enable right-click (and mobile long-press) settings popover for end users. Default: true. */
  menu: boolean;
  /** Persist user ON/OFF choice and menu preferences in localStorage. Default: true. */
  persist: boolean;
  /** localStorage key used when persist is true. Default: 'snowies:enabled'. */
  storageKey: string;
  /** Accessible label / tooltip when effects are active. */
  labelOn: string;
  /** Accessible label / tooltip when effects are paused. */
  labelOff: string;
  /** Visible text when variant is 'pill' and effects are active. Default: 'Holiday'. */
  textOn: string;
  /** Visible text when variant is 'pill' and effects are off. Default: 'Paused'. */
  textOff: string;
  /** Optional custom SVG string to replace the default snowflake icon. */
  icon?: string;
  /** Optional custom CSS overrides for colors and border radius. */
  style?: ToggleButtonStyle;
  /** CSS z-index. Default: 9999. */
  zIndex: number;
}

export interface SnowiesLabels {
  toggleLabelOn: string;
  toggleLabelOff: string;
  toggleTextOn: string;
  toggleTextOff: string;
  toggleMenuHint: string;
  menuTitle: string;
  reset: string;
  snow: string;
  snowClassic: string;
  snowFine: string;
  snowCrystals: string;
  snowShimmer: string;
  snowAccumulate: string;
  densityLight: string;
  densityMedium: string;
  densityHeavy: string;
  lights: string;
  lightsClassic: string;
  lightsMinimal: string;
  animTwinkle: string;
  animWave: string;
  animSteady: string;
  paletteClassic: string;
  paletteWarm: string;
  paletteIce: string;
  buttonBurst: string;
  buttonSnow: string;
  styleSubtle: string;
  styleFluffy: string;
  sceneSanta: string;
  sceneSnowmen: string;
}

export interface ScheduleOptions {
  /** Start date in 'MM-DD' (recurring yearly) or 'YYYY-MM-DD' format. */
  from: string;
  /** End date in 'MM-DD' (recurring yearly, supports wrapping across New Year) or 'YYYY-MM-DD' format. */
  to: string;
  /** Optional reference Date (useful for previews and testing). Defaults to new Date(). */
  now?: Date;
}

export interface SnowiesOptions {
  preset?: SnowiesPreset;
  /** Optional UI labels override (defaults to English). Import ready-made locales from 'snowies/locales/es', etc. */
  labels?: Partial<SnowiesLabels>;
  /** Initial active state (can be overridden by persisted user preference or schedule). Default: true. */
  enabled?: boolean;
  /** Automatically pause animations when prefers-reduced-motion: reduce is active. Default: true. */
  respectReducedMotion?: boolean;
  /** Optional active date window. Outside this range, effects remain inactive. */
  schedule?: ScheduleOptions | false;
  snow?: boolean | Partial<SnowOptions>;
  lights?: boolean | Partial<LightsOptions>;
  buttonBurst?: boolean | Partial<ButtonBurstOptions>;
  buttonSnow?: boolean | Partial<ButtonSnowOptions>;
  scene?: boolean | Partial<SceneOptions>;
  toggleButton?: boolean | Partial<ToggleButtonOptions>;
  /** Callback fired whenever active state changes. */
  onChange?: (state: SnowiesState) => void;
}

export interface ResolvedSnowiesConfig {
  preset: SnowiesPreset;
  labels: SnowiesLabels;
  enabled: boolean;
  respectReducedMotion: boolean;
  schedule: ScheduleOptions | false;
  snow: SnowOptions;
  lights: LightsOptions;
  buttonBurst: ButtonBurstOptions;
  buttonSnow: ButtonSnowOptions;
  scene: SceneOptions;
  toggleButton: ToggleButtonOptions;
  onChange?: (state: SnowiesState) => void;
}

export interface SnowiesState {
  active: boolean;
  inSchedule: boolean;
  reducedMotion: boolean;
  userDisabled: boolean;
  config: ResolvedSnowiesConfig;
}

export interface SnowiesController {
  /** Enable all configured Christmas effects (overrides reduced motion/persisted off for this user). */
  enable(): void;
  /** Disable all configured Christmas effects. */
  disable(): void;
  /** Toggle effects ON/OFF and return the new active state. */
  toggle(): boolean;
  /** Trigger a manual snow burst at viewport coordinates or from an HTML element. */
  burst(target: HTMLElement | { x: number; y: number }): void;
  /** Dynamically update configuration or switch presets at runtime. */
  update(options: SnowiesOptions): void;
  /** Get current runtime state. */
  getState(): SnowiesState;
  /** Cleanly remove all DOM nodes, canvas loops, and event listeners. */
  destroy(): void;
}
