import type { GarlandOptions } from '../types';
import { resolveContainer } from '../utils/motion';

export interface GarlandModule {
  destroy(): void;
}

export function createGarland(options: GarlandOptions): GarlandModule {
  if (typeof document === 'undefined') {
    return { destroy() {} };
  }

  const host = document.createElement('div');
  host.setAttribute('data-snowies-garland', '');
  host.setAttribute('aria-hidden', 'true');
  Object.assign(host.style, {
    position: options.position,
    inset: '0 0 auto 0',
    zIndex: String(options.zIndex),
    pointerEvents: 'none',
    overflow: 'hidden',
  });

  const shadow = host.attachShadow({ mode: 'open' });

  const branches = Array.from({ length: 15 }, (_, index) => {
    const x = index * 86 - 12;
    const y = index % 2 ? 12 : 4;
    const rot = index % 2 ? 9 : -5;
    return `
      <g transform="translate(${x} ${y}) rotate(${rot})">
        <path d="M0 5 L94 34 M17 10 L13 39 M30 15 L30 47 M44 20 L48 55 M59 24 L67 57 M73 28 L86 53"
          fill="none" stroke="#1c5544" stroke-width="6" stroke-linecap="round" />
        <path d="M9 8 L33 -9 M22 12 L48 -4 M37 17 L64 2 M51 23 L77 11 M65 27 L94 17"
          fill="none" stroke="#28715a" stroke-width="5" stroke-linecap="round" />
        <path d="M5 5 L91 32 M22 13 L20 34 M49 21 L55 46 M70 28 L78 44"
          fill="none" stroke="#559372" stroke-width="1.5" stroke-linecap="round" opacity=".7" />
      </g>
    `;
  }).join('');

  const lightsMarkup = options.showLights
    ? `
      <path d="M0 32 Q200 68 400 31 T800 31 T1200 31" fill="none" stroke="#a98a46" stroke-width="1.5" />
      ${Array.from({ length: 18 }, (_, index) => {
        const x = 20 + index * 68;
        const y = (36 + Math.sin((index * Math.PI) / 5.7) * 10).toFixed(1);
        const delay = ((index % 5) * -0.7).toFixed(2);
        return `
          <g class="light" style="animation-delay:${delay}s">
            <circle cx="${x}" cy="${y}" r="12" fill="#f5d797" opacity=".13" />
            <rect x="${x - 2}" y="${Number(y) - 8}" width="4" height="4" rx="1" fill="#b69756" />
            <ellipse cx="${x}" cy="${y}" rx="3.5" ry="5" fill="#ffe2a2" />
          </g>
        `;
      }).join('')}
    `
    : '';

  const ornaments = [
    { x: 118, y: 76, fill: '#a92c3b' },
    { x: 1045, y: 85, fill: '#2255a0' },
  ]
    .map(
      (o) => `
      <g>
        <path d="M${o.x} 24 V${o.y - 21}" stroke="#d3b572" stroke-width="1.5" />
        <rect x="${o.x - 5}" y="${o.y - 22}" width="10" height="7" rx="2" fill="#d3b572" />
        <circle cx="${o.x}" cy="${o.y}" r="18" fill="${o.fill}" stroke="#d3b572" stroke-width="1" />
        <path d="M${o.x - 17} ${o.y - 5} Q${o.x} ${o.y + 9} ${o.x + 17} ${o.y - 5} M${o.x - 15} ${o.y + 8} Q${o.x} ${o.y + 18} ${o.x + 15} ${o.y + 8}"
          stroke="#efd8a4" fill="none" stroke-width="1.5" opacity=".8" />
        <ellipse cx="${o.x - 7}" cy="${o.y - 7}" rx="3" ry="5" fill="white" opacity=".2" />
      </g>
    `,
    )
    .join('');

  const heightCss = options.compact ? '72px' : 'clamp(90px, 12vw, 160px)';

  shadow.innerHTML = `
    <style>
      :host { display: block; height: ${heightCss}; }
      svg { width: 100%; height: 100%; display: block; }
      .light {
        will-change: opacity;
        animation: garland-glow 4.5s ease-in-out infinite alternate;
      }
      @keyframes garland-glow {
        from { opacity: 0.65; }
        to { opacity: 1; }
      }
      @media (prefers-reduced-motion: reduce) {
        .light { animation: none; }
      }
    </style>
    <svg viewBox="0 0 1200 148" preserveAspectRatio="xMidYMin slice" focusable="false">
      <path d="M-20 10 Q280 64 600 18 Q920 63 1220 10" fill="none" stroke="#153f35" stroke-width="14" />
      ${branches}
      ${lightsMarkup}
      ${ornaments}
    </svg>
  `;

  const container = resolveContainer(options.container);
  container.appendChild(host);

  return {
    destroy() {
      host.remove();
    },
  };
}
