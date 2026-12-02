import type { ButtonSnowOptions } from '../types';

export interface ButtonSnowModule {
  destroy(): void;
}

/**
 * Subtle & fine organic snow layer: soft curved top ridge, gentle organic drips,
 * tapered rounded ends (no flat rectangular top or harsh side cuts).
 */
const SUBTLE_SNOW_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 16" preserveAspectRatio="none">
    <defs>
      <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="72%" stop-color="#f2f8ff"/>
        <stop offset="100%" stop-color="#dceeff"/>
      </linearGradient>
    </defs>
    <path d="M4 9 C6 5.5, 16 4, 30 4.5 C46 5, 62 3.2, 82 4 C102 4.8, 120 3.4, 136 4.6 C148 5.5, 154 6.5, 156 9 C155 11.2, 148 11.5, 140 10 C130 8.2, 122 12.2, 110 11.4 C98 10.6, 90 8.5, 76 10.8 C64 12.6, 54 9.2, 42 10.6 C30 12, 20 8.8, 12 10.6 C7 11.6, 4.5 10.6, 4 9 Z" fill="url(#sg)" stroke="#cbe3fa" stroke-width="0.7" stroke-linejoin="round"/>
  </svg>`,
);

/**
 * Fluffy snow mound: fuller rounded pillows along the top edge with 3 soft
 * organic snow drips hanging gently over the button edge.
 */
const FLUFFY_SNOW_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 24" preserveAspectRatio="none">
    <defs>
      <linearGradient id="fg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="62%" stop-color="#f4f9ff"/>
        <stop offset="100%" stop-color="#d4eaff"/>
      </linearGradient>
    </defs>
    <path d="M3 13 C5 6, 18 3, 34 4.5 C46 5.6, 56 1.5, 74 2.8 C90 4, 102 1.8, 118 3.6 C134 5.4, 150 4.5, 157 12.5 C157 16, 151 17.2, 145 15 C140 13.2, 138 19.5, 131 19.5 C124 19.5, 122 13.8, 112 14.4 C100 15, 95 21.5, 86 21.5 C77 21.5, 74 14.5, 62 14.8 C50 15.1, 46 19.8, 38 19.6 C30 19.4, 28 14.2, 19 15.2 C11 16.2, 3.5 16.2, 3 13 Z" fill="url(#fg)" stroke="#c2dff8" stroke-width="0.85" stroke-linejoin="round"/>
  </svg>`,
);

const ALL_BUTTONS_SELECTOR =
  'button:not([data-snowies-ignore]):not([disabled]), [role="button"]:not([data-snowies-ignore]):not([aria-disabled="true"])';

function buildSelectors(options: ButtonSnowOptions): string[] {
  const raw = options.mode === 'all' ? ALL_BUTTONS_SELECTOR : options.selector;
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function createButtonSnow(options: ButtonSnowOptions): ButtonSnowModule {
  if (typeof document === 'undefined') {
    return { destroy() {} };
  }

  const selectors = buildSelectors(options);
  if (selectors.length === 0) {
    return { destroy() {} };
  }

  const isFluffy = options.style === 'fluffy';
  const svg = isFluffy ? FLUFFY_SNOW_SVG : SUBTLE_SNOW_SVG;
  const height = isFluffy ? '16px' : '11px';
  const topOffset = isFluffy ? '-7px' : '-4px';
  const insetX = isFluffy ? '3px' : '4px';

  const baseRule = selectors.map((s) => `:where(${s})`).join(', ');
  const afterRule = selectors.map((s) => `:where(${s})::after`).join(', ');

  const styleEl = document.createElement('style');
  styleEl.setAttribute('data-snowies-button-snow', '');
  styleEl.textContent = `
    ${baseRule} {
      position: relative;
      overflow: visible;
    }
    ${afterRule} {
      content: "";
      position: absolute;
      top: ${topOffset};
      left: ${insetX};
      right: ${insetX};
      height: ${height};
      pointer-events: none;
      z-index: 1;
      background: url("data:image/svg+xml,${svg}") no-repeat top center / 100% 100%;
      filter: drop-shadow(0 1.5px 2px rgba(30, 64, 110, 0.24));
    }
  `;

  document.head.appendChild(styleEl);

  return {
    destroy() {
      styleEl.remove();
    },
  };
}
