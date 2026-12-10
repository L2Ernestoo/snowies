import type {
  ButtonSnowStyle,
  LightsAnimation,
  LightsStyle,
  ResolvedSnowiesConfig,
  SnowStyle,
  ToggleButtonOptions,
} from '../types';
import type { UserPreferences } from '../utils/storage';

export interface ToggleMenuCallbacks {
  onToggle(): void;
  onPatchPrefs(patch: UserPreferences): void;
  onResetPrefs(): void;
}

export interface ToggleModule {
  updateState(active: boolean, config: ResolvedSnowiesConfig): void;
  destroy(): void;
}

const DEFAULT_SNOWFLAKE_SVG = `
<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M12 2v20M4.93 7l14.14 10M19.07 7L4.93 17"/>
  <path d="M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/>
  <path d="M5.5 10.5L8 10l-.5-2.5M18.5 13.5L16 14l.5 2.5"/>
</svg>`;

const THEMES: Record<
  ToggleButtonOptions['theme'],
  {
    bg: string;
    bgOff: string;
    color: string;
    muted: string;
    border: string;
    accent: string;
    panelBg: string;
    segBg: string;
    segActiveBg: string;
    segActiveText: string;
    trackOff: string;
  }
> = {
  minimal: {
    bg: 'rgba(18, 18, 20, 0.72)',
    bgOff: 'rgba(18, 18, 20, 0.45)',
    color: '#f4f4f5',
    muted: '#8e8e93',
    border: 'rgba(255, 255, 255, 0.14)',
    accent: '#93c5fd',
    panelBg: 'rgba(12, 12, 14, 0.94)',
    segBg: 'rgba(255, 255, 255, 0.06)',
    segActiveBg: '#fafafa',
    segActiveText: '#09090b',
    trackOff: 'rgba(255, 255, 255, 0.18)',
  },
  dark: {
    bg: '#111113',
    bgOff: 'rgba(17, 17, 19, 0.65)',
    color: '#fafafa',
    muted: '#8a8a93',
    border: '#27272a',
    accent: '#ffffff',
    panelBg: '#0a0a0b',
    segBg: '#161618',
    segActiveBg: '#fafafa',
    segActiveText: '#000000',
    trackOff: '#27272a',
  },
  light: {
    bg: 'rgba(255, 255, 255, 0.9)',
    bgOff: 'rgba(255, 255, 255, 0.64)',
    color: '#18181b',
    muted: '#71717a',
    border: 'rgba(24, 24, 27, 0.13)',
    accent: '#09090b',
    panelBg: 'rgba(255, 255, 255, 0.96)',
    segBg: '#f4f4f5',
    segActiveBg: '#09090b',
    segActiveText: '#ffffff',
    trackOff: '#d4d4d8',
  },
  festive: {
    bg: 'rgba(12, 45, 37, 0.88)',
    bgOff: 'rgba(12, 45, 37, 0.5)',
    color: '#fef3c7',
    muted: '#9bc4b6',
    border: 'rgba(253, 224, 138, 0.28)',
    accent: '#53d69d',
    panelBg: 'rgba(9, 34, 28, 0.96)',
    segBg: 'rgba(255, 255, 255, 0.07)',
    segActiveBg: '#fef3c7',
    segActiveText: '#0c2d25',
    trackOff: 'rgba(255, 255, 255, 0.2)',
  },
};

export function createToggleButton(
  options: ToggleButtonOptions,
  initialActive: boolean,
  initialConfig: ResolvedSnowiesConfig,
  callbacks: ToggleMenuCallbacks,
): ToggleModule {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return { updateState() {}, destroy() {} };
  }

  const host = document.createElement('div');
  host.setAttribute('data-snowies-toggle', '');

  const offset = `${Math.max(0, options.offset)}px`;
  const topOffset = `${Math.max(0, options.offset) + 42}px`;
  const posStyles: Record<ToggleButtonOptions['position'], Record<string, string>> = {
    'bottom-right': { bottom: offset, right: offset },
    'bottom-left': { bottom: offset, left: offset },
    'top-right': { top: topOffset, right: offset },
    'top-left': { top: topOffset, left: offset },
  };

  Object.assign(host.style, {
    position: 'fixed',
    zIndex: String(options.zIndex),
    ...(posStyles[options.position] ?? posStyles['bottom-right']),
  });

  const shadow = host.attachShadow({ mode: 'open' });
  const baseTheme = THEMES[options.theme] ?? THEMES.minimal;
  const custom = options.style ?? {};

  const bg = custom.background ?? baseTheme.bg;
  const bgOff = custom.backgroundOff ?? baseTheme.bgOff;
  const color = custom.color ?? baseTheme.color;
  const border = custom.borderColor ?? baseTheme.border;
  const accent = custom.accentColor ?? baseTheme.accent;
  const radius = custom.borderRadius ?? '999px';

  const isPill = options.variant === 'pill';
  const dim = options.size === 'md' ? 40 : 34;
  const iconSize = options.size === 'md' ? 16 : 14;

  const isTop = options.position.startsWith('top');
  const isLeft = options.position.endsWith('left');
  const menuAnchorCss = `
    ${isTop ? 'top: calc(100% + 8px);' : 'bottom: calc(100% + 8px);'}
    ${isLeft ? 'left: 0;' : 'right: 0;'}
    transform-origin: ${isTop ? 'top' : 'bottom'} ${isLeft ? 'left' : 'right'};
  `;

  const style = document.createElement('style');
  style.textContent = `
    :host { display: block; line-height: 0; position: relative; }
    * { box-sizing: border-box; }
    .trigger {
      all: unset;
      position: relative;
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      height: ${dim}px;
      ${isPill ? `padding: 0 ${options.size === 'md' ? 13 : 11}px;` : `width: ${dim}px; padding: 0;`}
      border-radius: ${radius};
      border: 1px solid ${border};
      background: ${bg};
      color: ${color};
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.16);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: ${options.size === 'md' ? '12.5px' : '11.5px'};
      font-weight: 500;
      letter-spacing: 0.01em;
      cursor: pointer;
      user-select: none;
      -webkit-user-select: none;
      opacity: 0.74;
      transition: opacity 0.2s ease, transform 0.16s ease, background 0.2s ease, border-color 0.2s ease;
    }
    .trigger:hover,
    .trigger.is-menu-open {
      opacity: 1;
      transform: translateY(-1px);
    }
    .trigger:active { transform: scale(0.95); }
    .trigger:focus-visible {
      opacity: 1;
      outline: 2px solid ${accent};
      outline-offset: 2px;
    }
    .trigger[aria-pressed="false"] {
      background: ${bgOff};
      opacity: 0.52;
    }
    .trigger[aria-pressed="false"]:hover,
    .trigger[aria-pressed="false"].is-menu-open {
      opacity: 0.94;
    }
    .icon-wrap {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: ${iconSize}px;
      height: ${iconSize}px;
      flex-shrink: 0;
      transition: transform 0.3s ease, opacity 0.2s ease;
    }
    .icon-wrap svg { width: 100%; height: 100%; display: block; }
    .trigger[aria-pressed="true"] .icon-wrap { transform: rotate(30deg); }
    .trigger[aria-pressed="false"] .icon-wrap { opacity: 0.55; }
    .dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: ${accent};
      transition: opacity 0.2s ease, transform 0.2s ease;
      ${isPill ? '' : 'position: absolute; top: 6px; right: 6px;'}
    }
    .trigger[aria-pressed="false"] .dot { opacity: 0; transform: scale(0.4); }
    .text { line-height: 1; white-space: nowrap; }

    /* Context settings popover */
    .menu {
      position: absolute;
      ${menuAnchorCss}
      width: 244px;
      padding: 12px;
      border-radius: 12px;
      border: 1px solid ${border};
      background: ${baseTheme.panelBg};
      color: ${color};
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.32);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      line-height: 1.3;
      display: flex;
      flex-direction: column;
      gap: 10px;
      opacity: 0;
      transform: scale(0.95);
      pointer-events: none;
      transition: opacity 0.14s ease, transform 0.14s ease;
    }
    .menu.is-open {
      opacity: 1;
      transform: scale(1);
      pointer-events: auto;
    }
    .menu-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 8px;
      border-bottom: 1px solid ${border};
    }
    .menu-title {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: ${baseTheme.muted};
    }
    .reset-btn {
      all: unset;
      font-size: 11px;
      font-weight: 500;
      color: ${baseTheme.muted};
      cursor: pointer;
      padding: 2px 6px;
      border-radius: 5px;
      transition: color 0.15s ease, background 0.15s ease;
    }
    .reset-btn:hover {
      color: ${color};
      background: ${baseTheme.segBg};
    }
    .group {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding-bottom: 9px;
      border-bottom: 1px solid ${border};
    }
    .group:last-child {
      padding-bottom: 0;
      border-bottom: 0;
    }
    .row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 12.5px;
      font-weight: 500;
      cursor: pointer;
      user-select: none;
    }
    .sw {
      appearance: none;
      -webkit-appearance: none;
      position: relative;
      width: 30px;
      height: 17px;
      border-radius: 999px;
      background: ${baseTheme.trackOff};
      cursor: pointer;
      margin: 0;
      flex-shrink: 0;
      transition: background 0.16s ease;
    }
    .sw::after {
      content: "";
      position: absolute;
      top: 2px;
      left: 2px;
      width: 13px;
      height: 13px;
      border-radius: 50%;
      background: ${color};
      transition: transform 0.16s ease, background 0.16s ease;
    }
    .sw:checked {
      background: ${baseTheme.segActiveBg};
    }
    .sw:checked::after {
      transform: translateX(13px);
      background: ${baseTheme.segActiveText};
    }
    .sub-row {
      display: flex;
      flex-direction: column;
      gap: 5px;
      transition: opacity 0.15s ease;
    }
    .sub-row.is-dim {
      opacity: 0.35;
      pointer-events: none;
    }
    .seg {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 3px;
      padding: 2px;
      border-radius: 7px;
      background: ${baseTheme.segBg};
    }
    .seg.cols-2 {
      grid-template-columns: repeat(2, 1fr);
    }
    .seg button {
      all: unset;
      box-sizing: border-box;
      height: 23px;
      border-radius: 5px;
      font-size: 11px;
      font-weight: 500;
      color: ${baseTheme.muted};
      text-align: center;
      cursor: pointer;
      transition: background 0.14s ease, color 0.14s ease;
    }
    .seg button:hover {
      color: ${color};
    }
    .seg button.is-active {
      background: ${baseTheme.segActiveBg};
      color: ${baseTheme.segActiveText};
    }
  `;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'trigger';
  button.innerHTML = `
    <span class="icon-wrap" aria-hidden="true">${options.icon ?? DEFAULT_SNOWFLAKE_SVG}</span>
    ${isPill ? '<span class="text"></span>' : ''}
    <span class="dot" aria-hidden="true"></span>
  `;

  const textEl = button.querySelector<HTMLSpanElement>('.text');

  // Optional right-click / long-press settings menu
  let menuEl: HTMLDivElement | null = null;
  let menuOpen = false;
  let longPressTimer: number | undefined;
  let suppressNextClick = false;

  const setMenuOpen = (open: boolean) => {
    if (!menuEl || menuOpen === open) return;
    menuOpen = open;
    menuEl.classList.toggle('is-open', open);
    button.classList.toggle('is-menu-open', open);
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
  };

  if (options.menu) {
    const L = initialConfig.labels;
    const esc = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-expanded', 'false');

    menuEl = document.createElement('div');
    menuEl.className = 'menu';
    menuEl.setAttribute('role', 'dialog');
    menuEl.setAttribute('aria-label', L.menuTitle);
    menuEl.innerHTML = `
      <div class="menu-head">
        <span class="menu-title">${esc(L.menuTitle)}</span>
        <button type="button" class="reset-btn" data-action="reset">${esc(L.reset)}</button>
      </div>

      <div class="group">
        <label class="row">
          <span>${esc(L.snow)}</span>
          <input type="checkbox" class="sw" data-field="snowEnabled" />
        </label>
        <div class="sub-row" data-sub="snow">
          <div class="seg cols-2" data-seg="snowStyle">
            <button type="button" data-val="classic">${esc(L.snowClassic)}</button>
            <button type="button" data-val="fine">${esc(L.snowFine)}</button>
            <button type="button" data-val="crystals">${esc(L.snowCrystals)}</button>
            <button type="button" data-val="shimmer">${esc(L.snowShimmer)}</button>
          </div>
          <div class="seg" data-seg="snowDensity">
            <button type="button" data-val="light">${esc(L.densityLight)}</button>
            <button type="button" data-val="medium">${esc(L.densityMedium)}</button>
            <button type="button" data-val="heavy">${esc(L.densityHeavy)}</button>
          </div>
          <label class="row" style="font-size:11.5px;opacity:.88;padding-top:2px;">
            <span>${esc(L.snowAccumulate)}</span>
            <input type="checkbox" class="sw" data-field="snowAccumulate" />
          </label>
        </div>
      </div>

      <div class="group">
        <label class="row">
          <span>${esc(L.lights)}</span>
          <input type="checkbox" class="sw" data-field="lightsEnabled" />
        </label>
        <div class="sub-row" data-sub="lights">
          <div class="seg cols-2" data-seg="lightsStyle">
            <button type="button" data-val="classic">${esc(L.lightsClassic)}</button>
            <button type="button" data-val="minimal">${esc(L.lightsMinimal)}</button>
          </div>
          <div class="seg" data-seg="lightsAnimation">
            <button type="button" data-val="twinkle">${esc(L.animTwinkle)}</button>
            <button type="button" data-val="wave">${esc(L.animWave)}</button>
            <button type="button" data-val="steady">${esc(L.animSteady)}</button>
          </div>
          <div class="seg" data-seg="lightsPalette">
            <button type="button" data-val="classic">${esc(L.paletteClassic)}</button>
            <button type="button" data-val="warm">${esc(L.paletteWarm)}</button>
            <button type="button" data-val="ice">${esc(L.paletteIce)}</button>
          </div>
        </div>
      </div>

      <div class="group">
        <label class="row">
          <span>${esc(L.buttonBurst)}</span>
          <input type="checkbox" class="sw" data-field="buttonBurstEnabled" />
        </label>
      </div>

      <div class="group">
        <label class="row">
          <span>${esc(L.buttonSnow)}</span>
          <input type="checkbox" class="sw" data-field="buttonSnowEnabled" />
        </label>
        <div class="sub-row" data-sub="buttonSnow">
          <div class="seg cols-2" data-seg="buttonSnowStyle">
            <button type="button" data-val="subtle">${esc(L.styleSubtle)}</button>
            <button type="button" data-val="fluffy">${esc(L.styleFluffy)}</button>
          </div>
        </div>
      </div>

      <div class="group">
        <label class="row">
          <span>${esc(L.sceneSanta)}</span>
          <input type="checkbox" class="sw" data-field="sceneSanta" />
        </label>
        <label class="row">
          <span>${esc(L.sceneSnowmen)}</span>
          <input type="checkbox" class="sw" data-field="sceneSnowmen" />
        </label>
      </div>
    `;

    menuEl.addEventListener('change', (event) => {
      const input = event.target as HTMLInputElement;
      const field = input.dataset.field as keyof UserPreferences | undefined;
      if (!field) return;
      callbacks.onPatchPrefs({ [field]: input.checked });
    });

    menuEl.addEventListener('click', (event) => {
      const target = event.target as Element;
      const resetBtn = target.closest<HTMLButtonElement>('[data-action="reset"]');
      if (resetBtn) {
        callbacks.onResetPrefs();
        return;
      }

      const segBtn = target.closest<HTMLButtonElement>('[data-seg] button[data-val]');
      if (!segBtn) return;
      const segGroup = segBtn.closest<HTMLElement>('[data-seg]');
      const key = segGroup?.dataset.seg;
      const val = segBtn.dataset.val;
      if (!key || !val) return;

      if (key === 'snowStyle') {
        callbacks.onPatchPrefs({ snowStyle: val as SnowStyle });
      } else if (key === 'snowDensity') {
        callbacks.onPatchPrefs({ snowDensity: val as 'light' | 'medium' | 'heavy' });
      } else if (key === 'lightsStyle') {
        callbacks.onPatchPrefs({ lightsStyle: val as LightsStyle });
      } else if (key === 'lightsAnimation') {
        callbacks.onPatchPrefs({ lightsAnimation: val as LightsAnimation });
      } else if (key === 'lightsPalette') {
        callbacks.onPatchPrefs({ lightsPalette: val as 'classic' | 'warm' | 'ice' });
      } else if (key === 'buttonSnowStyle') {
        callbacks.onPatchPrefs({ buttonSnowStyle: val as ButtonSnowStyle });
      }
    });
  }

  const syncMenuControls = (active: boolean, cfg: ResolvedSnowiesConfig) => {
    if (!menuEl) return;

    const snowOn = active && cfg.snow.enabled;
    const lightsOn = active && cfg.lights.enabled;
    const burstOn = active && cfg.buttonBurst.enabled;
    const btnSnowOn = active && cfg.buttonSnow.enabled;

    const setCheck = (field: string, checked: boolean) => {
      const inp = menuEl!.querySelector<HTMLInputElement>(`input[data-field="${field}"]`);
      if (inp) inp.checked = checked;
    };

    const setSeg = (seg: string, val: string) => {
      menuEl!.querySelectorAll<HTMLButtonElement>(`[data-seg="${seg}"] button`).forEach((b) => {
        b.classList.toggle('is-active', b.dataset.val === val);
      });
    };

    setCheck('snowEnabled', snowOn);
    setCheck('snowAccumulate', snowOn && cfg.snow.accumulate);
    setCheck('lightsEnabled', lightsOn);
    setCheck('buttonBurstEnabled', burstOn);
    setCheck('buttonSnowEnabled', btnSnowOn);
    setCheck('sceneSanta', active && cfg.scene.enabled && cfg.scene.santa);
    setCheck('sceneSnowmen', active && cfg.scene.enabled && cfg.scene.snowmen);

    menuEl.querySelector('[data-sub="snow"]')?.classList.toggle('is-dim', !snowOn);
    menuEl.querySelector('[data-sub="lights"]')?.classList.toggle('is-dim', !lightsOn);
    menuEl.querySelector('[data-sub="buttonSnow"]')?.classList.toggle('is-dim', !btnSnowOn);

    setSeg('snowStyle', cfg.snow.style);
    setSeg('snowDensity', typeof cfg.snow.density === 'string' ? cfg.snow.density : 'medium');
    setSeg('lightsStyle', cfg.lights.style);
    setSeg('lightsAnimation', cfg.lights.animation);
    setSeg(
      'lightsPalette',
      typeof cfg.lights.palette === 'string' ? cfg.lights.palette : 'classic',
    );
    setSeg('buttonSnowStyle', cfg.buttonSnow.style);
  };

  const updateState = (active: boolean, cfg: ResolvedSnowiesConfig) => {
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
    const baseLabel = active ? options.labelOn : options.labelOff;
    button.setAttribute('aria-label', baseLabel);
    button.setAttribute(
      'title',
      options.menu ? `${baseLabel} (${cfg.labels.toggleMenuHint})` : baseLabel,
    );
    if (textEl) {
      textEl.textContent = active ? options.textOn : options.textOff;
    }
    syncMenuControls(active, cfg);
  };

  const onButtonClick = () => {
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    callbacks.onToggle();
  };

  const onContextMenu = (event: MouseEvent) => {
    if (!options.menu) return;
    event.preventDefault();
    setMenuOpen(!menuOpen);
  };

  const onTouchStart = () => {
    if (!options.menu) return;
    longPressTimer = window.setTimeout(() => {
      suppressNextClick = true;
      setMenuOpen(!menuOpen);
    }, 450);
  };

  const cancelLongPress = () => {
    if (longPressTimer) {
      window.clearTimeout(longPressTimer);
      longPressTimer = undefined;
    }
  };

  const onDocPointerDown = (event: PointerEvent) => {
    if (!menuOpen) return;
    if (!event.composedPath().includes(host)) {
      setMenuOpen(false);
    }
  };

  const onDocKeyDown = (event: KeyboardEvent) => {
    if (menuOpen && event.key === 'Escape') {
      setMenuOpen(false);
      button.focus();
    }
  };

  updateState(initialActive, initialConfig);

  button.addEventListener('click', onButtonClick);
  if (options.menu) {
    button.addEventListener('contextmenu', onContextMenu);
    button.addEventListener('touchstart', onTouchStart, { passive: true });
    button.addEventListener('touchend', cancelLongPress, { passive: true });
    button.addEventListener('touchmove', cancelLongPress, { passive: true });
    button.addEventListener('touchcancel', cancelLongPress, { passive: true });
    document.addEventListener('pointerdown', onDocPointerDown, { passive: true });
    document.addEventListener('keydown', onDocKeyDown);
  }

  shadow.appendChild(style);
  shadow.appendChild(button);
  if (menuEl) shadow.appendChild(menuEl);
  document.body.appendChild(host);

  return {
    updateState,
    destroy() {
      cancelLongPress();
      button.removeEventListener('click', onButtonClick);
      if (options.menu) {
        button.removeEventListener('contextmenu', onContextMenu);
        button.removeEventListener('touchstart', onTouchStart);
        button.removeEventListener('touchend', cancelLongPress);
        button.removeEventListener('touchmove', cancelLongPress);
        button.removeEventListener('touchcancel', cancelLongPress);
        document.removeEventListener('pointerdown', onDocPointerDown);
        document.removeEventListener('keydown', onDocKeyDown);
      }
      host.remove();
    },
  };
}
