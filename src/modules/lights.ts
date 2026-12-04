import type { BulbColor, LightsOptions, LightsPalette } from '../types';
import { resolveContainer } from '../utils/motion';

export interface LightsModule {
  destroy(): void;
}

const PALETTES: Record<'classic' | 'warm' | 'ice', BulbColor[]> = {
  classic: [
    { color: '#ffd16c', core: '#fff4ca' },
    { color: '#ef5262', core: '#ffd0cd' },
    { color: '#ffc35c', core: '#fff3bc' },
    { color: '#53d69d', core: '#d5ffe8' },
    { color: '#7cbaff', core: '#e0f5ff' },
  ],
  warm: [
    { color: '#ffd16c', core: '#fff7d6' },
    { color: '#ffb347', core: '#ffefc2' },
    { color: '#ffe08a', core: '#ffffff' },
    { color: '#f7a440', core: '#fff0c9' },
  ],
  ice: [
    { color: '#7cbaff', core: '#e6f7ff' },
    { color: '#b4e4ff', core: '#ffffff' },
    { color: '#5ce1e6', core: '#e0ffff' },
    { color: '#9ec5ff', core: '#eef6ff' },
  ],
};

function resolvePalette(palette: LightsPalette): BulbColor[] {
  if (Array.isArray(palette) && palette.length > 0) return palette;
  if (typeof palette === 'string' && palette in PALETTES) {
    return PALETTES[palette];
  }
  return PALETTES.classic;
}

const BACKDROP_STYLES: Record<LightsOptions['backdrop'], string> = {
  pine: 'radial-gradient(ellipse at 50% 0, #285344, transparent 75%), #0c2d25',
  dark: 'linear-gradient(180deg, rgba(10, 15, 26, 0.92), rgba(10, 15, 26, 0.55) 75%, transparent)',
  transparent: 'transparent',
};

const CLASSIC_HEIGHT = 42;
const MINIMAL_HEIGHT = 20;
const INTERACTIVE_TARGET_SELECTOR =
  'a, button, input, select, textarea, label, summary, [role="button"], [role="link"], [contenteditable="true"]';

export function createLights(options: LightsOptions): LightsModule {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return { destroy() {} };
  }

  const isMinimal = options.style === 'minimal';
  const stripHeight = isMinimal ? MINIMAL_HEIGHT : CLASSIC_HEIGHT;

  const host = document.createElement('div');
  host.setAttribute('data-snowies-lights', '');
  host.setAttribute('aria-hidden', 'true');

  // Always click-through so fixed/sticky navbars underneath remain 100% clickable
  if (options.position === 'fixed') {
    Object.assign(host.style, {
      position: 'fixed',
      top: '0',
      left: '0',
      right: '0',
      zIndex: String(options.zIndex),
      pointerEvents: 'none',
    });
  } else if (options.position === 'sticky') {
    Object.assign(host.style, {
      position: 'sticky',
      top: '0',
      left: '0',
      right: '0',
      zIndex: String(options.zIndex),
      pointerEvents: 'none',
    });
  } else {
    Object.assign(host.style, {
      position: 'relative',
      width: '100%',
      zIndex: String(options.zIndex),
      pointerEvents: 'none',
    });
  }

  let prevBodyPaddingTop: string | null = null;
  if (options.position === 'fixed' && options.pushBody) {
    prevBodyPaddingTop = document.body.style.paddingTop;
    const currentPx = parseFloat(window.getComputedStyle(document.body).paddingTop) || 0;
    document.body.style.paddingTop = `${currentPx + stripHeight}px`;
  }

  const shadow = host.attachShadow({ mode: 'open' });
  const colors = resolvePalette(options.palette);
  const bulbCount = Math.max(6, Math.min(64, Math.round(options.bulbs)));
  const mobileCutoff = Math.max(10, Math.round(bulbCount * 0.45));
  const bg = BACKDROP_STYLES[options.backdrop] ?? BACKDROP_STYLES.transparent;
  const animMode = options.animation ?? 'twinkle';

  const glassAnimCss =
    animMode === 'steady'
      ? 'opacity: 0.96;'
      : animMode === 'wave'
        ? 'animation: glass-wave 2.4s ease-in-out var(--wave-delay) infinite;'
        : 'animation: glass-glow var(--bulb-duration) ease-in-out var(--bulb-delay) infinite alternate;';

  const haloAnimCss =
    animMode === 'steady'
      ? 'opacity: 0.28;'
      : animMode === 'wave'
        ? 'animation: halo-wave 2.4s ease-in-out var(--wave-delay) infinite;'
        : 'animation: halo-glow var(--bulb-duration) ease-in-out var(--bulb-delay) infinite alternate;';

  const glintAnimCss =
    animMode === 'steady'
      ? 'opacity: 0.35; transform: translate(-50%, -50%) scale(0.78);'
      : animMode === 'wave'
        ? 'animation: glint-wave 2.4s ease-in-out var(--wave-delay) infinite;'
        : 'animation: glint-twinkle var(--bulb-duration) ease-in-out var(--bulb-delay) infinite alternate;';

  const style = document.createElement('style');
  style.textContent = `
    :host { display: block; line-height: 0; pointer-events: none; }
    .strip {
      position: relative;
      isolation: isolate;
      display: flex;
      align-items: flex-start;
      justify-content: space-around;
      width: 100%;
      height: ${stripHeight}px;
      padding: 0 6px;
      margin: 0;
      border: 0;
      box-sizing: border-box;
      overflow-x: clip;
      overflow-y: visible;
      background: ${bg};
      pointer-events: none;
      user-select: none;
    }
    .wire {
      position: absolute;
      inset: 0 0 auto;
      width: 100%;
      height: ${isMinimal ? 7 : 10}px;
      pointer-events: none;
    }
    .lamp {
      position: relative;
      display: flex;
      flex: 1 1 0;
      min-width: 0;
      flex-direction: column;
      align-items: center;
      padding-top: ${isMinimal ? '2px' : '3px'};
      transform-origin: 50% 2px;
      will-change: transform;
      ${isMinimal ? '' : 'animation: lamp-sway var(--bulb-duration) ease-in-out var(--bulb-delay) infinite alternate;'}
    }
    .cord {
      z-index: 1;
      width: 1px;
      height: var(--bulb-cord);
      background: #a39871;
    }
    .socket {
      z-index: 2;
      width: 7px;
      height: 5px;
      border-radius: 2px 2px 0 0;
      background: repeating-linear-gradient(180deg, #a99561 0 1px, #51482e 1px 2px);
    }
    .glass {
      position: relative;
      z-index: 2;
      display: flex;
      width: 11px;
      height: 17px;
      align-items: center;
      justify-content: center;
      border: 1px solid var(--bulb-color);
      border-radius: 40% 40% 55% 55%;
      background:
        radial-gradient(ellipse at 30% 22%, #fff 0, transparent 32%),
        radial-gradient(ellipse at 50% 35%, var(--bulb-core) 5%, var(--bulb-color) 80%);
      box-shadow: 0 0 5px var(--bulb-color), 0 0 12px var(--bulb-color);
      will-change: opacity, transform;
      ${glassAnimCss}
      transition: transform 0.25s ease, opacity 0.25s ease;
    }
    .filament {
      width: 3px;
      height: 8px;
      border-radius: 50%;
      background: var(--bulb-core);
      box-shadow: 0 0 4px #fff;
    }
    .halo {
      position: absolute;
      z-index: 0;
      top: -2px;
      left: 50%;
      width: 58px;
      height: 58px;
      transform: translateX(-50%);
      background: radial-gradient(ellipse at 50% 44%, var(--bulb-color) 0%, transparent 66%);
      opacity: 0.2;
      pointer-events: none;
      will-change: opacity;
      ${haloAnimCss}
      transition: opacity 0.25s ease;
    }

    /* Minimal micro-LED fairy lights */
    .strip--minimal .lamp {
      padding-top: var(--dot-drop);
    }
    .dot {
      position: relative;
      z-index: 2;
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: radial-gradient(circle, #ffffff 15%, var(--bulb-core) 48%, var(--bulb-color) 100%);
      box-shadow: 0 0 4px var(--bulb-color), 0 0 9px var(--bulb-color);
      will-change: opacity, transform;
      ${glassAnimCss}
      transition: transform 0.22s ease, opacity 0.22s ease;
    }
    .glint {
      position: absolute;
      z-index: 3;
      top: 50%;
      left: 50%;
      width: 16px;
      height: 16px;
      pointer-events: none;
      will-change: opacity, transform;
      ${glintAnimCss}
      transition: opacity 0.22s ease, transform 0.22s ease;
    }
    .glint::before,
    .glint::after {
      content: "";
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      border-radius: 999px;
      background: linear-gradient(90deg, transparent 0%, var(--bulb-core) 38%, #ffffff 50%, var(--bulb-core) 62%, transparent 100%);
    }
    .glint::before {
      width: 16px;
      height: 1.2px;
    }
    .glint::after {
      width: 1.2px;
      height: 16px;
      background: linear-gradient(180deg, transparent 0%, var(--bulb-core) 38%, #ffffff 50%, var(--bulb-core) 62%, transparent 100%);
    }
    .strip--minimal .halo {
      top: -6px;
      width: 26px;
      height: 26px;
      background: radial-gradient(circle, var(--bulb-color) 0%, transparent 68%);
    }

    .lamp.is-near .glass,
    .strip.is-celebrating .glass,
    .lamp.is-near .dot,
    .strip.is-celebrating .dot {
      animation: none;
      opacity: 1;
      transform: scale(1.22);
    }
    .lamp.is-near .glint,
    .strip.is-celebrating .glint {
      animation: none;
      opacity: 1;
      transform: translate(-50%, -50%) scale(1.25);
    }
    .lamp.is-near .halo,
    .strip.is-celebrating .halo {
      animation: none;
      opacity: 0.62;
    }
    @keyframes lamp-sway {
      from { transform: rotate(var(--bulb-tilt)); }
      to { transform: rotate(calc(var(--bulb-tilt) * -1)); }
    }
    @keyframes glass-glow {
      from { opacity: 0.62; }
      to { opacity: 1; }
    }
    @keyframes halo-glow {
      from { opacity: 0.1; }
      to { opacity: 0.34; }
    }
    @keyframes glass-wave {
      0%, 58%, 100% { opacity: 0.45; transform: scale(0.92); }
      22% { opacity: 1; transform: scale(1.14); }
    }
    @keyframes halo-wave {
      0%, 58%, 100% { opacity: 0.06; }
      22% { opacity: 0.54; }
    }
    @keyframes glint-twinkle {
      0%, 45% { opacity: 0; transform: translate(-50%, -50%) scale(0.35); }
      100% { opacity: 0.95; transform: translate(-50%, -50%) scale(1.08); }
    }
    @keyframes glint-wave {
      0%, 52%, 100% { opacity: 0; transform: translate(-50%, -50%) scale(0.3); }
      22% { opacity: 1; transform: translate(-50%, -50%) scale(1.18); }
    }
    @media (max-width: 640px) {
      .lamp:nth-of-type(n + ${mobileCutoff + 1}) { display: none; }
    }
    @media (prefers-reduced-motion: reduce) {
      .lamp, .glass, .dot, .glint, .halo { animation: none; transition: none; }
    }
  `;

  const strip = document.createElement('div');
  strip.className = isMinimal ? 'strip strip--minimal' : 'strip';
  strip.setAttribute('data-style', isMinimal ? 'minimal' : 'classic');
  strip.setAttribute('data-animation', animMode);
  strip.setAttribute('data-interactive', options.interactive ? 'true' : 'false');
  strip.setAttribute('aria-hidden', 'true');

  strip.innerHTML = isMinimal
    ? `
      <svg class="wire" viewBox="0 0 1240 7" preserveAspectRatio="none" focusable="false" aria-hidden="true">
        <path d="M-10 1 Q150 6.5 310 2 T620 2 T930 2 T1250 1" fill="none" stroke="rgba(148, 163, 184, 0.36)" stroke-width="0.9" />
      </svg>
    `
    : `
      <svg class="wire" viewBox="0 0 1240 10" preserveAspectRatio="none" focusable="false" aria-hidden="true">
        <path d="M-10 1 Q145 11 300 2 T610 2 T920 2 T1250 1" fill="none" stroke="#071c17" stroke-width="3" />
        <path d="M-10 1 Q145 11 300 2 T610 2 T920 2 T1250 1" fill="none" stroke="#829070" stroke-width=".65" opacity=".7" />
      </svg>
    `;

  const lamps: HTMLSpanElement[] = [];
  for (let i = 0; i < bulbCount; i++) {
    const c = colors[i % colors.length];
    const lamp = document.createElement('span');
    lamp.className = 'lamp';
    lamp.setAttribute('aria-hidden', 'true');
    lamp.style.setProperty('--bulb-color', c.color);
    lamp.style.setProperty('--bulb-core', c.core);
    lamp.style.setProperty('--bulb-delay', `${i * (isMinimal ? -0.37 : -0.43)}s`);
    lamp.style.setProperty('--wave-delay', `${(i * -0.09).toFixed(2)}s`);
    lamp.style.setProperty('--bulb-duration', `${(isMinimal ? 2.4 : 3.4) + (i % 5) * 0.35}s`);

    if (isMinimal) {
      lamp.style.setProperty('--dot-drop', `${2 + (i % 3) * 2}px`);
      lamp.innerHTML = `
        <span class="dot"><span class="glint"></span></span>
        <span class="halo"></span>
      `;
    } else {
      lamp.style.setProperty('--bulb-cord', `${4 + (i % 3) * 2}px`);
      lamp.style.setProperty('--bulb-tilt', `${i % 2 ? 5 : -5}deg`);
      lamp.innerHTML = `
        <span class="cord"></span>
        <span class="socket"></span>
        <span class="glass"><span class="filament"></span></span>
        <span class="halo"></span>
      `;
    }

    strip.appendChild(lamp);
    lamps.push(lamp);
  }

  let glowTimer: number | undefined;
  let hoveredIndex: number | null = null;

  const updateNear = (idx: number | null) => {
    if (hoveredIndex === idx) return;
    hoveredIndex = idx;
    for (let i = 0; i < lamps.length; i++) {
      const near = hoveredIndex !== null && Math.abs(hoveredIndex - i) <= 1;
      lamps[i].classList.toggle('is-near', near);
    }
  };

  const handleCelebrate = () => {
    strip.classList.add('is-celebrating');
    if (glowTimer) window.clearTimeout(glowTimer);
    glowTimer = window.setTimeout(() => {
      strip.classList.remove('is-celebrating');
    }, 1800);
  };

  const cleanups: Array<() => void> = [];
  if (options.interactive) {
    const onPointerMove = (event: PointerEvent) => {
      const rect = strip.getBoundingClientRect();
      if (
        event.clientY >= rect.top - 4 &&
        event.clientY <= rect.bottom + 8 &&
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        rect.width > 0
      ) {
        const visibleCount =
          window.innerWidth <= 640 ? Math.min(bulbCount, mobileCutoff) : bulbCount;
        const ratio = (event.clientX - rect.left) / rect.width;
        const idx = Math.max(0, Math.min(visibleCount - 1, Math.floor(ratio * visibleCount)));
        updateNear(idx);
      } else if (hoveredIndex !== null) {
        updateNear(null);
      }
    };

    const onLeave = () => updateNear(null);

    const onDocClick = (event: MouseEvent) => {
      const rect = strip.getBoundingClientRect();
      if (
        event.clientY < rect.top ||
        event.clientY > rect.bottom ||
        event.clientX < rect.left ||
        event.clientX > rect.right
      ) {
        return;
      }
      if (event.target instanceof Element && event.target.closest(INTERACTIVE_TARGET_SELECTOR)) {
        return;
      }
      handleCelebrate();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave, { passive: true });
    document.addEventListener('click', onDocClick, { passive: true });

    cleanups.push(() => {
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('click', onDocClick);
    });
  }

  shadow.appendChild(style);
  shadow.appendChild(strip);

  const container = resolveContainer(options.container);
  if (options.position === 'fixed' || options.position === 'sticky') {
    container.prepend(host);
  } else {
    container.appendChild(host);
  }

  return {
    destroy() {
      if (glowTimer) window.clearTimeout(glowTimer);
      cleanups.forEach((fn) => fn());
      host.remove();
      if (prevBodyPaddingTop !== null) {
        document.body.style.paddingTop = prevBodyPaddingTop;
      }
    },
  };
}
