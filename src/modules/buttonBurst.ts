import type { ButtonBurstOptions } from '../types';

export interface ButtonBurstModule {
  trigger(target: HTMLElement | { x: number; y: number }): void;
  destroy(): void;
}

const SNOW_CAP_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 14" preserveAspectRatio="none"><path d="M0 10 Q10 2 22 7 T48 6 T76 8 T102 5 T120 9 L120 0 L0 0 Z" fill="#ffffff"/><path d="M0 10 Q10 2 22 7 T48 6 T76 8 T102 5 T120 9" fill="none" stroke="#d7edff" stroke-width="1.2"/></svg>`,
);

const CRYSTAL_SVG = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M8 1.5v13M2.4 4.75l11.2 6.5M13.6 4.75l-11.2 6.5"/></svg>`;

export function createButtonBurst(options: ButtonBurstOptions): ButtonBurstModule {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return { trigger() {}, destroy() {} };
  }

  const overlayHost = document.createElement('div');
  overlayHost.setAttribute('data-snowies-burst-layer', '');
  overlayHost.setAttribute('aria-hidden', 'true');
  Object.assign(overlayHost.style, {
    position: 'fixed',
    inset: '0',
    zIndex: String(options.zIndex),
    overflow: 'hidden',
    pointerEvents: 'none',
  });

  const shadow = overlayHost.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = `
    .burst-group {
      position: fixed;
      inset: 0;
      pointer-events: none;
    }
    .p {
      position: absolute;
      display: block;
      width: var(--s);
      height: var(--s);
      border-radius: 50%;
      background: #fff;
      box-shadow: 0 0 9px #8dd6ff, 0 0 2px #2965b4;
      will-change: transform, opacity;
      animation: snow-burst cubic-bezier(.14, .65, .32, 1) both;
    }
    .p.is-crystal {
      width: calc(var(--s) + 8px);
      height: calc(var(--s) + 8px);
      color: #e8f7ff;
      background: transparent;
      box-shadow: none;
      filter: drop-shadow(0 0 4px rgba(92, 174, 255, 0.85));
    }
    .p.is-crystal svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    @keyframes snow-burst {
      0% { opacity: 0; transform: translate3d(0, 0, 0) scale(.3); }
      12% { opacity: 1; }
      65% { opacity: .95; transform: translate3d(var(--bx), var(--by), 0) scale(1); }
      100% { opacity: 0; transform: translate3d(var(--bx), var(--bf), 0) rotate(80deg) scale(.4); }
    }
  `;
  shadow.appendChild(style);
  document.body.appendChild(overlayHost);

  let snowCapStyleEl: HTMLStyleElement | null = null;
  if (options.snowCap && options.snowCapSelector) {
    const capSelectors = options.snowCapSelector
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (capSelectors.length > 0) {
      const baseSelector = capSelectors.join(', ');
      const afterSelector = capSelectors.map((s) => `${s}::after`).join(', ');

      snowCapStyleEl = document.createElement('style');
      snowCapStyleEl.setAttribute('data-snowies-snowcap', '');
      snowCapStyleEl.textContent = `
        ${baseSelector} {
          position: relative;
        }
        ${afterSelector} {
          content: "";
          position: absolute;
          top: -3px;
          left: 8px;
          right: 8px;
          height: 9px;
          pointer-events: none;
          background: url("data:image/svg+xml,${SNOW_CAP_SVG}") no-repeat top center / 100% 100%;
          filter: drop-shadow(0 1px 2px rgba(71, 130, 180, 0.45));
        }
      `;
      document.head.appendChild(snowCapStyleEl);
    }
  }

  const activeTimers = new Set<number>();
  const isMobile = () => window.innerWidth <= 640;

  const trigger = (target: HTMLElement | { x: number; y: number }) => {
    let x: number;
    let y: number;

    if ('x' in target && 'y' in target && !(target instanceof HTMLElement)) {
      x = target.x;
      y = target.y;
    } else {
      const bounds = target.getBoundingClientRect();
      x = bounds.left + bounds.width / 2;
      y = bounds.top + bounds.height / 2;
    }

    const total = Math.max(8, Math.min(96, Math.round(options.particles)));
    const count = isMobile() ? Math.round(total * 0.65) : total;

    const group = document.createElement('div');
    group.className = 'burst-group';

    let maxDuration = 0;
    for (let i = 0; i < count; i++) {
      const angle = (i * Math.PI * 2) / count;
      const distance = 90 + (i % 7) * 29;
      const bx = Math.cos(angle) * distance;
      const by = Math.sin(angle) * distance;
      const size = 3 + (i % 5) * 1.4;
      const duration = 850 + (i % 5) * 80;
      const isCrystal = options.crystals && i % 4 === 0;

      if (duration > maxDuration) maxDuration = duration;

      const span = document.createElement('span');
      span.className = isCrystal ? 'p is-crystal' : 'p';
      span.style.left = `${x}px`;
      span.style.top = `${y}px`;
      span.style.setProperty('--bx', `${bx.toFixed(1)}px`);
      span.style.setProperty('--by', `${by.toFixed(1)}px`);
      span.style.setProperty('--bf', `${(by + 100).toFixed(1)}px`);
      span.style.setProperty('--s', `${size}px`);
      span.style.animationDuration = `${duration}ms`;
      if (isCrystal) span.innerHTML = CRYSTAL_SVG;
      group.appendChild(span);
    }

    shadow.appendChild(group);

    const timer = window.setTimeout(() => {
      group.remove();
      activeTimers.delete(timer);
    }, maxDuration + 120);
    activeTimers.add(timer);
  };

  const handleClick = (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest('[data-snowies-toggle], [data-snowies-lights]')) return;

    const matched = target.closest<HTMLElement>(options.selector);
    if (!matched) return;
    if (
      (matched instanceof HTMLButtonElement && matched.disabled) ||
      matched.getAttribute('aria-disabled') === 'true'
    ) {
      return;
    }

    trigger(matched);
  };

  document.addEventListener('click', handleClick, { passive: true });

  return {
    trigger,
    destroy() {
      document.removeEventListener('click', handleClick);
      activeTimers.forEach((id) => window.clearTimeout(id));
      activeTimers.clear();
      overlayHost.remove();
      snowCapStyleEl?.remove();
    },
  };
}
