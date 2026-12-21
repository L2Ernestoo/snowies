import type { SceneOptions } from '../types';

export interface SceneModule {
  destroy(): void;
}

interface Sparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  gold: boolean;
}

const SANTA_SVG = `
<svg width="168" height="44" viewBox="0 0 168 44" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M58 23 Q86 25 112 20 Q130 18 145 19" stroke="#d4af63" stroke-width="0.9" opacity="0.7" fill="none"/>
  <g class="sleigh">
    <path d="M12 37 Q10 37 10 35 Q10 33 13 33 L50 33 Q58 33 61 27" stroke="#d4af63" stroke-width="1.7" stroke-linecap="round" fill="none"/>
    <path d="M21 33 L21 29 M44 33 L44 29" stroke="#d4af63" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M15 21 Q15 29 24 29 L48 29 Q55 29 56 22 Q51 23 47 20 L42 22 L23 22 Q18 22 15 21 Z" fill="#c93644"/>
    <path d="M16 21 Q20 22.5 47 21.5" stroke="#f5d387" stroke-width="1.1" stroke-linecap="round"/>
    <circle cx="24" cy="19" r="5.5" fill="#9a6840"/>
    <path d="M21 15 L24 12 L27 15" stroke="#d4af63" stroke-width="1.1" fill="none"/>
    <ellipse cx="37" cy="19" rx="5.2" ry="6" fill="#d93848"/>
    <path d="M32.5 20.5 H41.5" stroke="#18181b" stroke-width="1.5"/>
    <rect x="36" y="19.5" width="2.2" height="2" rx="0.4" fill="#ffd16c"/>
    <circle cx="38" cy="11.5" r="3.4" fill="#f7d5bd"/>
    <path d="M35.5 12.2 Q38 17 41.2 12.5 Z" fill="#ffffff"/>
    <path d="M34.5 10 Q38 5 42 9.5 L34.5 10 Z" fill="#d93848"/>
    <path d="M34 10 H42" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="33.5" cy="7.8" r="1.4" fill="#ffffff"/>
  </g>
  <g transform="translate(88, 12)">
    <g class="deer-1">
      <ellipse cx="14" cy="14" rx="7.5" ry="3.8" fill="#a47551"/>
      <path d="M19 12 L23 6 L27 7 L25 10 L21 13 Z" fill="#a47551"/>
      <path d="M22.5 6 L21 2 M21.5 3.5 L19.5 3 M24 6 L25 2.5" stroke="#d8c1a3" stroke-width="1" stroke-linecap="round"/>
      <path d="M9 17 L6 23 M12 17 L13 23 M17 17 L21 22 M19 16 L24 20" stroke="#855b3c" stroke-width="1.3" stroke-linecap="round"/>
      <circle cx="6.5" cy="12.5" r="1.3" fill="#efe4d8"/>
    </g>
  </g>
  <g transform="translate(124, 10)">
    <g class="deer-2">
      <ellipse cx="14" cy="14" rx="7.5" ry="3.8" fill="#b3825c"/>
      <path d="M19 12 L23 6 L27.5 7 L25 10 L21 13 Z" fill="#b3825c"/>
      <path d="M22.5 6 L21 2 M21.5 3.5 L19.5 3 M24 6 L25 2.5" stroke="#e2ceb4" stroke-width="1" stroke-linecap="round"/>
      <path d="M9 17 L5.5 22.5 M12 17 L13.5 23 M17 17 L21.5 22 M19 16 L24.5 19.5" stroke="#8f6342" stroke-width="1.3" stroke-linecap="round"/>
      <circle cx="6.5" cy="12.5" r="1.3" fill="#f5ede4"/>
      <circle cx="27.8" cy="7.4" r="1.5" fill="#ff4d5e"/>
      <circle cx="27.8" cy="7.4" r="3.6" fill="#ff4d5e" opacity="0.35"/>
    </g>
  </g>
</svg>`;

const SNOWMAN_LEFT_SVG = `
<svg class="snowman snowman-1" width="46" height="56" viewBox="0 0 48 58" fill="none" aria-hidden="true">
  <ellipse cx="24" cy="54" rx="14" ry="3.2" fill="rgba(71,110,150,0.22)"/>
  <circle cx="24" cy="43" r="11.5" fill="#ffffff" stroke="#c8dff5" stroke-width="1"/>
  <circle cx="24" cy="30" r="8.2" fill="#ffffff" stroke="#c8dff5" stroke-width="1"/>
  <path d="M16 30 L8 25 M10 26.5 L8 23.5" stroke="#7c563a" stroke-width="1.4" stroke-linecap="round"/>
  <g class="arm-right">
    <path d="M32 30 L40 24 M37.5 26 L39.5 22.5" stroke="#7c563a" stroke-width="1.4" stroke-linecap="round"/>
  </g>
  <circle cx="24" cy="34" r="1.15" fill="#27272a"/>
  <circle cx="24" cy="39" r="1.15" fill="#27272a"/>
  <path d="M17.5 24.5 Q24 27 30.5 24.5" stroke="#d93848" stroke-width="3.2" stroke-linecap="round"/>
  <path class="scarf" d="M28 25.5 L31 33.5" stroke="#d93848" stroke-width="2.8" stroke-linecap="round"/>
  <circle cx="24" cy="18.5" r="6" fill="#ffffff" stroke="#c8dff5" stroke-width="1"/>
  <circle cx="22" cy="17.5" r="0.95" fill="#18181b"/>
  <circle cx="26" cy="17.5" r="0.95" fill="#18181b"/>
  <path d="M24 19 L29 20.2 L24 20.8 Z" fill="#f97316"/>
  <rect x="16.5" y="12" width="15" height="2" rx="1" fill="#18181b"/>
  <rect x="19" y="5" width="10" height="7.5" rx="1.5" fill="#18181b"/>
  <rect x="19" y="10.2" width="10" height="1.8" fill="#d93848"/>
</svg>`;

const SNOWMAN_RIGHT_SVG = `
<svg class="snowman snowman-2" width="38" height="46" viewBox="0 0 48 58" fill="none" aria-hidden="true">
  <ellipse cx="24" cy="54" rx="13" ry="3" fill="rgba(71,110,150,0.2)"/>
  <circle cx="24" cy="43" r="11" fill="#ffffff" stroke="#c8dff5" stroke-width="1"/>
  <circle cx="24" cy="30.5" r="7.8" fill="#ffffff" stroke="#c8dff5" stroke-width="1"/>
  <path d="M16.5 30.5 L9.5 27" stroke="#7c563a" stroke-width="1.35" stroke-linecap="round"/>
  <g class="arm-right">
    <path d="M31.5 30.5 L38.5 25.5" stroke="#7c563a" stroke-width="1.35" stroke-linecap="round"/>
  </g>
  <circle cx="24" cy="35" r="1.1" fill="#27272a"/>
  <circle cx="24" cy="40" r="1.1" fill="#27272a"/>
  <path d="M18 25 Q24 27.5 30 25" stroke="#3b82f6" stroke-width="3" stroke-linecap="round"/>
  <path class="scarf" d="M20 26 L18 33" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="24" cy="19" r="5.8" fill="#ffffff" stroke="#c8dff5" stroke-width="1"/>
  <circle cx="22.2" cy="18.2" r="0.9" fill="#18181b"/>
  <circle cx="25.8" cy="18.2" r="0.9" fill="#18181b"/>
  <path d="M24 19.5 L19.5 20.6 L24 21.1 Z" fill="#f97316"/>
  <path d="M18.2 15.5 C18.5 9.5, 29.5 9.5, 29.8 15.5 Z" fill="#2563eb"/>
  <rect x="17.6" y="14.2" width="12.8" height="2.4" rx="1.2" fill="#e0f2fe"/>
  <circle cx="24" cy="9.2" r="2" fill="#e0f2fe"/>
</svg>`;

export function createScene(options: SceneOptions): SceneModule {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return { destroy() {} };
  }

  if (!options.santa && !options.snowmen) {
    return { destroy() {} };
  }

  const host = document.createElement('div');
  host.setAttribute('data-snowies-scene', '');
  host.setAttribute('data-santa', options.santa ? 'true' : 'false');
  host.setAttribute('data-snowmen', options.snowmen ? 'true' : 'false');
  host.setAttribute('aria-hidden', 'true');
  Object.assign(host.style, {
    position: 'fixed',
    inset: '0',
    pointerEvents: 'none',
    overflow: 'hidden',
    zIndex: String(options.zIndex),
  });

  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = `
    :host { display: block; pointer-events: none; }
    .trail-canvas {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }
    .santa {
      position: fixed;
      top: 0;
      left: 0;
      opacity: 0;
      will-change: transform, opacity;
      pointer-events: none;
    }
    .sleigh {
      transform-box: fill-box;
      transform-origin: center;
      animation: sleigh-bob 1.8s ease-in-out infinite;
    }
    .deer-1 {
      transform-box: fill-box;
      transform-origin: center;
      animation: deer-gallop 0.65s ease-in-out infinite;
    }
    .deer-2 {
      transform-box: fill-box;
      transform-origin: center;
      animation: deer-gallop 0.65s ease-in-out -0.32s infinite;
    }
    .snowman {
      position: fixed;
      bottom: 6px;
      pointer-events: none;
      transform-origin: 50% 92%;
      animation: snowman-sway 4.2s ease-in-out infinite;
    }
    .snowman-1 { left: 32px; }
    .snowman-2 {
      right: 78px;
      bottom: 7px;
      animation-duration: 3.6s;
      animation-delay: -1.4s;
    }
    .snowman .arm-right {
      transform-origin: 35px 38px;
    }
    .snowman.is-waving .arm-right {
      animation: snowman-wave 0.72s ease-in-out infinite;
    }
    .snowman .scarf {
      transform-origin: 28px 31px;
      animation: scarf-flutter 3.2s ease-in-out infinite;
    }
    @keyframes sleigh-bob {
      0%, 100% { transform: translateY(0) rotate(-2deg); }
      50% { transform: translateY(-4px) rotate(1.5deg); }
    }
    @keyframes deer-gallop {
      0%, 100% { transform: translateY(0) rotate(-4deg); }
      50% { transform: translateY(-3px) rotate(4deg); }
    }
    @keyframes snowman-sway {
      0%, 100% { transform: rotate(-2deg); }
      50% { transform: rotate(2deg); }
    }
    @keyframes snowman-wave {
      0%, 100% { transform: rotate(0deg); }
      35% { transform: rotate(-22deg); }
      70% { transform: rotate(10deg); }
    }
    @keyframes scarf-flutter {
      0%, 100% { transform: rotate(0deg); }
      50% { transform: rotate(6deg); }
    }
    @media (max-width: 640px) {
      .snowman-2 { display: none; }
      .snowman-1 { left: 16px; transform: scale(0.85); }
    }
    @media (prefers-reduced-motion: reduce) {
      .santa, .trail-canvas { display: none; }
      .snowman, .snowman .arm-right, .snowman .scarf { animation: none; }
    }
  `;
  shadow.appendChild(style);

  const cleanups: Array<() => void> = [];

  // Optional Santa + Reindeer flight + stardust trail
  if (options.santa) {
    const canvas = document.createElement('canvas');
    canvas.className = 'trail-canvas';
    shadow.appendChild(canvas);

    const santaEl = document.createElement('div');
    santaEl.className = 'santa';
    santaEl.innerHTML = SANTA_SVG;
    shadow.appendChild(santaEl);

    const ctx = canvas.getContext('2d');
    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let lastTime = 0;
    let destroyed = false;
    let paused = document.visibilityState === 'hidden';

    const intervalSec = Math.max(8, options.santaInterval || 28);
    let active = false;
    let progress = 0;
    let cooldown = 1.4; // Initial quick pass so user sees Santa shortly after enabling
    const sparkles: Sparkle[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const tick = (now: number) => {
      if (destroyed || paused) return;
      if (!lastTime) lastTime = now;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (ctx) {
        ctx.clearRect(0, 0, width, height);
      }

      if (active) {
        // Scale flight speed cleanly with viewport width (~10-13s across desktop)
        const durationSec = Math.max(7, Math.min(14, (width + 360) / 135));
        progress += dt / durationSec;

        const x = -180 + progress * (width + 360);
        const arcY = 76 - Math.sin(progress * Math.PI) * 24;
        santaEl.style.opacity = '1';
        santaEl.style.transform = `translate3d(${x.toFixed(1)}px, ${arcY.toFixed(1)}px, 0)`;

        if (ctx && Math.random() < 0.65 && sparkles.length < 90) {
          sparkles.push({
            x: x + 14 + (Math.random() - 0.5) * 14,
            y: arcY + 28 + (Math.random() - 0.5) * 10,
            vx: -18 - Math.random() * 20,
            vy: 8 + Math.random() * 14,
            r: 0.9 + Math.random() * 1.4,
            life: 1,
            gold: Math.random() > 0.35,
          });
        }

        if (progress >= 1) {
          active = false;
          cooldown = intervalSec;
          santaEl.style.opacity = '0';
        }
      } else {
        cooldown -= dt;
        if (cooldown <= 0) {
          active = true;
          progress = 0;
        }
      }

      if (ctx && sparkles.length > 0) {
        for (let i = sparkles.length - 1; i >= 0; i--) {
          const s = sparkles[i];
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.life -= dt * 1.15;
          if (s.life <= 0) {
            sparkles.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = s.life * 0.85;
          ctx.fillStyle = s.gold ? '#ffd16c' : '#ffffff';
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      paused = document.visibilityState === 'hidden';
      if (paused) {
        if (rafId) window.cancelAnimationFrame(rafId);
        rafId = 0;
        lastTime = 0;
      } else if (!destroyed && !rafId) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    if (!paused) rafId = window.requestAnimationFrame(tick);

    cleanups.push(() => {
      destroyed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    });
  }

  // Optional waving snowmen along the bottom edge
  if (options.snowmen) {
    const wrap = document.createElement('div');
    wrap.innerHTML = `${SNOWMAN_LEFT_SVG}${SNOWMAN_RIGHT_SVG}`;
    const snowmen = Array.from(wrap.querySelectorAll<SVGSVGElement>('.snowman'));
    snowmen.forEach((sm) => shadow.appendChild(sm));

    const onPointerMove = (event: PointerEvent) => {
      const px = event.clientX;
      const py = event.clientY;
      for (const sm of snowmen) {
        const rect = sm.getBoundingClientRect();
        if (rect.width === 0) continue;
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        sm.classList.toggle('is-waving', Math.hypot(px - cx, py - cy) < 92);
      }
    };

    const onLeave = () => {
      snowmen.forEach((sm) => sm.classList.remove('is-waving'));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave, { passive: true });

    cleanups.push(() => {
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    });
  }

  document.body.appendChild(host);

  return {
    destroy() {
      cleanups.forEach((fn) => fn());
      host.remove();
    },
  };
}
