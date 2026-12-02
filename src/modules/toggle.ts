import type { ToggleButtonOptions } from '../types';

export interface ToggleModule {
  setActive(active: boolean): void;
  destroy(): void;
}

const POSITION_STYLES: Record<ToggleButtonOptions['position'], Record<string, string>> = {
  'bottom-right': { bottom: '20px', right: '20px' },
  'bottom-left': { bottom: '20px', left: '20px' },
  'top-right': { top: '56px', right: '20px' },
  'top-left': { top: '56px', left: '20px' },
};

const THEMES: Record<
  ToggleButtonOptions['theme'],
  { bg: string; bgOff: string; color: string; border: string; shadow: string }
> = {
  festive: {
    bg: 'linear-gradient(135deg, #134e3e 0%, #0c2d25 100%)',
    bgOff: 'rgba(15, 23, 42, 0.78)',
    color: '#fff6da',
    border: 'rgba(255, 214, 118, 0.45)',
    shadow: '0 8px 24px rgba(12, 45, 37, 0.42)',
  },
  dark: {
    bg: 'rgba(15, 23, 42, 0.92)',
    bgOff: 'rgba(15, 23, 42, 0.65)',
    color: '#e2f1ff',
    border: 'rgba(148, 163, 184, 0.35)',
    shadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
  },
  light: {
    bg: 'rgba(255, 255, 255, 0.94)',
    bgOff: 'rgba(241, 245, 249, 0.85)',
    color: '#0f3d32',
    border: 'rgba(15, 61, 50, 0.2)',
    shadow: '0 8px 24px rgba(15, 23, 42, 0.14)',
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
  const pos = POSITION_STYLES[options.position] ?? POSITION_STYLES['bottom-right'];

  Object.assign(host.style, {
    position: 'fixed',
    zIndex: String(options.zIndex),
    ...pos,
  });

  const shadow = host.attachShadow({ mode: 'open' });
  const theme = THEMES[options.theme] ?? THEMES.festive;

  const style = document.createElement('style');
  style.textContent = `
    :host { display: block; }
    button {
      all: unset;
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      height: 44px;
      padding: 0 14px;
      border-radius: 999px;
      border: 1px solid ${theme.border};
      background: ${theme.bg};
      color: ${theme.color};
      box-shadow: ${theme.shadow};
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.01em;
      cursor: pointer;
      user-select: none;
      transition: transform 0.18s ease, opacity 0.2s ease, background 0.2s ease;
    }
    button:hover {
      transform: translateY(-2px) scale(1.02);
    }
    button:active {
      transform: scale(0.96);
    }
    button:focus-visible {
      outline: 2px solid #ffd16c;
      outline-offset: 2px;
    }
    button[aria-pressed="false"] {
      background: ${theme.bgOff};
      opacity: 0.78;
    }
    .icon {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
      transition: transform 0.35s ease;
    }
    button[aria-pressed="true"] .icon {
      transform: rotate(30deg);
    }
    .dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #53d69d;
      box-shadow: 0 0 8px #53d69d;
      transition: background 0.2s ease, box-shadow 0.2s ease;
    }
    button[aria-pressed="false"] .dot {
      background: #94a3b8;
      box-shadow: none;
    }
    @media (max-width: 480px) {
      .text { display: none; }
      button { width: 44px; padding: 0; }
      .dot { position: absolute; top: 8px; right: 8px; width: 6px; height: 6px; }
    }
  `;

  const button = document.createElement('button');
  button.type = 'button';
  button.innerHTML = `
    <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="12" y1="2" x2="12" y2="22"></line>
      <line x1="4.93" y1="7" x2="19.07" y2="17"></line>
      <line x1="19.07" y1="7" x2="4.93" y2="17"></line>
      <polyline points="9.5 4.5 12 7 14.5 4.5"></polyline>
      <polyline points="9.5 19.5 12 17 14.5 19.5"></polyline>
    </svg>
    <span class="text"></span>
    <span class="dot" aria-hidden="true"></span>
  `;

  const textEl = button.querySelector<HTMLSpanElement>('.text')!;

  const setActive = (active: boolean) => {
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
    const label = active ? options.labelOn : options.labelOff;
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
    textEl.textContent = active ? 'Navidad ON' : 'Navidad OFF';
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
