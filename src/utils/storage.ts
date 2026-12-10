import type {
  ButtonSnowStyle,
  LightsAnimation,
  LightsStyle,
  SnowDensity,
  SnowStyle,
} from '../types';

export interface UserPreferences {
  snowEnabled?: boolean;
  snowStyle?: SnowStyle;
  snowDensity?: SnowDensity;
  snowAccumulate?: boolean;
  lightsEnabled?: boolean;
  lightsStyle?: LightsStyle;
  lightsAnimation?: LightsAnimation;
  lightsPalette?: 'classic' | 'warm' | 'ice';
  buttonBurstEnabled?: boolean;
  buttonSnowEnabled?: boolean;
  buttonSnowStyle?: ButtonSnowStyle;
  sceneSanta?: boolean;
  sceneSnowmen?: boolean;
}

export function readPersistedEnabled(storageKey: string): boolean | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(storageKey);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    return null;
  } catch {
    return null;
  }
}

export function writePersistedEnabled(storageKey: string, enabled: boolean): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(storageKey, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage errors (private browsing / sandboxed iframes)
  }
}

export function readPersistedPrefs(storageKey: string): UserPreferences | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(`${storageKey}:prefs`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed as UserPreferences;
  } catch {
    return null;
  }
}

export function writePersistedPrefs(storageKey: string, prefs: UserPreferences | null): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const key = `${storageKey}:prefs`;
    if (!prefs || Object.keys(prefs).length === 0) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify(prefs));
    }
  } catch {
    // Ignore storage errors
  }
}
