export type SnowiesPreset =
  | 'classic'
  | 'minimal'
  | 'festive'
  | 'light'
  | 'lights-only'
  | 'snow-only';

export type SnowDensity = 'light' | 'medium' | 'heavy' | number;

export interface BulbColor {
  color: string;
  core: string;
}

export type LightsPalette = 'classic' | 'warm' | 'ice' | BulbColor[];

export interface SnowOptions {
  enabled: boolean;
  /** Number of flakes or named density preset. Default: 'medium' (90 desktop / 48 mobile). */
  density: SnowDensity;
  /** Ice-blue flakes with soft blue glow for light/white backgrounds. Default: false. */
  contrasting: boolean;
  /** Fall speed multiplier. Default: 1. */
  speed: number;
  /** Gentle horizontal wind drift. Default: true. */
  wind: boolean;
  /** CSS z-index for the snow canvas. Default: 9990. */
  zIndex: number;
}

export interface LightsOptions {
  enabled: boolean;
  /** Positioning mode for the light strip. Default: 'fixed'. */
  position: 'fixed' | 'sticky' | 'inline';
  /** Background style behind the wire & bulbs. Default: 'pine'. */
  backdrop: 'pine' | 'transparent' | 'dark';
  /** Number of bulbs on desktop (automatically reduced on small screens). Default: 32. */
  bulbs: number;
  /** Bulb color palette. Default: 'classic'. */
  palette: LightsPalette;
  /** Hover neighbor highlight and click celebration glow. Default: true. */
  interactive: boolean;
  /** Add top padding to document.body when fixed so lights don't cover a top bar. Default: false. */
  pushBody: boolean;
  /** CSS z-index. Default: 9995. */
  zIndex: number;
  /** Optional target element or selector to mount into (defaults to document.body). */
  container?: HTMLElement | string | null;
}

export interface ButtonBurstOptions {
  enabled: boolean;
  /** CSS selector matched on click via event delegation. Default: 'button, [role="button"], [data-snowies-burst]'. */
  selector: string;
  /** Particles per click burst. Default: 48. */
  particles: number;
  /** Include ❄ crystal glyphs among snow dots. Default: true. */
  crystals: boolean;
  /** Add decorative snow-cap styling to elements matching snowCapSelector. Default: false. */
  snowCap: boolean;
  /** CSS selector for snow-capped buttons. Default: '[data-snowies-btn], .snowies-btn'. */
  snowCapSelector: string;
  /** CSS z-index for the burst overlay. Default: 9998. */
  zIndex: number;
}

export interface GarlandOptions {
  enabled: boolean;
  /** Positioning mode. Default: 'fixed'. */
  position: 'fixed' | 'absolute';
  /** Compact height mode (72px). Default: false. */
  compact: boolean;
  /** Render warm twinkling fairy lights along the pine garland. Default: true. */
  showLights: boolean;
  /** CSS z-index. Default: 9992. */
  zIndex: number;
  /** Optional target element or selector. */
  container?: HTMLElement | string | null;
}

export interface ToggleButtonOptions {
  enabled: boolean;
  /** Floating corner position. Default: 'bottom-right'. */
  position: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  /** Persist user ON/OFF choice in localStorage. Default: true. */
  persist: boolean;
  /** localStorage key used when persist is true. Default: 'snowies:enabled'. */
  storageKey: string;
  /** Tooltip / aria-label when effects are active. */
  labelOn: string;
  /** Tooltip / aria-label when effects are paused. */
  labelOff: string;
  /** Visual style of the floating button. Default: 'festive'. */
  theme: 'festive' | 'dark' | 'light';
  /** CSS z-index. Default: 9999. */
  zIndex: number;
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
  /** Initial active state (can be overridden by persisted user preference or schedule). Default: true. */
  enabled?: boolean;
  /** Automatically pause animations when prefers-reduced-motion: reduce is active. Default: true. */
  respectReducedMotion?: boolean;
  /** Optional active date window. Outside this range, effects remain inactive. */
  schedule?: ScheduleOptions | false;
  snow?: boolean | Partial<SnowOptions>;
  lights?: boolean | Partial<LightsOptions>;
  buttonBurst?: boolean | Partial<ButtonBurstOptions>;
  garland?: boolean | Partial<GarlandOptions>;
  toggleButton?: boolean | Partial<ToggleButtonOptions>;
  /** Callback fired whenever active state changes. */
  onChange?: (state: SnowiesState) => void;
}

export interface ResolvedSnowiesConfig {
  preset: SnowiesPreset;
  enabled: boolean;
  respectReducedMotion: boolean;
  schedule: ScheduleOptions | false;
  snow: SnowOptions;
  lights: LightsOptions;
  buttonBurst: ButtonBurstOptions;
  garland: GarlandOptions;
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
