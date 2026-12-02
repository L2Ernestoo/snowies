import type { ToggleButtonOptions } from '../types';

export interface ToggleModule {
  setActive(active: boolean): void;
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
  { bg: string; bgOff: string; color: string; border: string; accent: string }
> = {
  minimal: {
    bg: 'rgba(18, 18, 20, 0.72)',
    bgOff: 'rgba(18, 18, 20, 0.45)',
    color: '#e4e4e7',
    border: 'rgba(255, 255, 255, 0.14)',
    accent: '#93c5fd',
  },
  dark: {
    bg: '#111113',
    bgOff: 'rgba(17, 17, 19, 0.65)',
    color: '#fafafa',
    border: '#27272a',
    accent: '#ffffff',
  },
  light: {
    bg: 'rgba(255, 255, 255, 0.88)',
    bgOff: 'rgba(255, 255, 255, 0.62)',
    color: '#18181b',
    border: 'rgba(24, 24, 27, 0.12)',
    accent: '#2563eb',
  },
  festive: {
    bg: 'rgba(12, 45, 37, 0.88)',
    bgOff: 'rgba(12, 45, 37, 0.5)',
    color: '#fef3c7',
    border: 'rgba(253, 224, 138, 0.28)',
    accent: '#53d69d',
  },
};

export function createToggleButton(
  options: ToggleButtonOptions,
  initialActive: boolean,
  onToggle: () => void,
): ToggleModule {
  if (typeof document === 'undefined') {
    return { setActive() {}, destroy() {} };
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

  const style = document.createElement('style');
  style.textContent = `
    :host { display: block; line-height: 0; }
    button {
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
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.14);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: ${options.size === 'md' ? '12.5px' : '11.5px'};
      font-weight: 500;
      letter-spacing: 0.01em;
      cursor: pointer;
      user-select: none;
      opacity: 0.72;
      transition: opacity 0.2s ease, transform 0.16s ease, background 0.2s ease, border-color 0.2s ease;
    }
    button:hover {
      opacity: 1;
      transform: translateY(-1px);
    }
    button:active {
      transform: scale(0.95);
    }
    button:focus-visible {
      opacity: 1;
      outline: 2px solid ${accent};
      outline-offset: 2px;
    }
    button[aria-pressed="false"] {
      background: ${bgOff};
      opacity: 0.52;
    }
    button[aria-pressed="false"]:hover {
      opacity: 0.92;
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
    .icon-wrap svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    button[aria-pressed="true"] .icon-wrap {
      transform: rotate(30deg);
    }
    button[aria-pressed="false"] .icon-wrap {
      opacity: 0.55;
    }
    .dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: ${accent};
      transition: opacity 0.2s ease, transform 0.2s ease;
      ${isPill ? '' : 'position: absolute; top: 6px; right: 6px;'}
    }
    button[aria-pressed="false"] .dot {
      opacity: 0;
      transform: scale(0.4);
    }
    .text {
      line-height: 1;
      white-space: nowrap;
    }
  `;

  const button = document.createElement('button');
  button.type = 'button';
  button.innerHTML = `
    <span class="icon-wrap" aria-hidden="true">${options.icon ?? DEFAULT_SNOWFLAKE_SVG}</span>
    ${isPill ? '<span class="text"></span>' : ''}
    <span class="dot" aria-hidden="true"></span>
  `;

  const textEl = button.querySelector<HTMLSpanElement>('.text');

  const setActive = (active: boolean) => {
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
    const label = active ? options.labelOn : options.labelOff;
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
    if (textEl) {
      textEl.textContent = active ? options.textOn : options.textOff;
    }
  };

  setActive(initialActive);
  button.addEventListener('click', onToggle);

  shadow.appendChild(style);
  shadow.appendChild(button);
  document.body.appendChild(host);

  return {
    setActive,
    destroy() {
      button.removeEventListener('click', onToggle);
      host.remove();
    },
  };
}
