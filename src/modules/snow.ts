import type { SnowContrasting, SnowDensity, SnowOptions } from '../types';

export interface SnowModule {
  destroy(): void;
}

interface Flake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
  opacity: number;
  layer: 0 | 1 | 2;
}

const DENSITY_MAP: Record<'light' | 'medium' | 'heavy', number> = {
  light: 48,
  medium: 90,
  heavy: 150,
};

function resolveCount(density: SnowDensity, viewportWidth: number): number {
  const base =
    typeof density === 'number'
      ? Math.max(0, Math.min(400, Math.round(density)))
      : (DENSITY_MAP[density] ?? 90);
  return viewportWidth <= 640 ? Math.max(12, Math.round(base * 0.53)) : base;
}

function createPrng(initialSeed = 202611): () => number {
  let seed = initialSeed;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function parseRgbLuminance(color: string): number | null {
  const match =
    /rgba?\(\s*(\d+(?:\.\d+)?)[,\s]+(\d+(?:\.\d+)?)[,\s]+(\d+(?:\.\d+)?)(?:\s*[,/]\s*(\d*(?:\.\d+)?))?\s*\)/i.exec(
      color,
    );
  if (!match) return null;

  const alpha = match[4] !== undefined && match[4] !== '' ? Number(match[4]) : 1;
  if (Number.isNaN(alpha) || alpha < 0.1) return null;

  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

export function detectLightBackground(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;

  const candidates = [document.body, document.documentElement];
  for (const el of candidates) {
    if (!el) continue;
    const bg = window.getComputedStyle(el).backgroundColor;
    const lum = parseRgbLuminance(bg);
    if (lum !== null) {
      return lum > 0.55;
    }
  }

  if (typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: light)').matches;
  }
  return false;
}

function resolveContrasting(setting: SnowContrasting): boolean {
  return setting === 'auto' ? detectLightBackground() : Boolean(setting);
}

function createFlakeSprite(contrasting: boolean, soft: boolean): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const size = soft ? 32 : 20;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const ctx = sprite.getContext('2d');
  if (!ctx) return null;

  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);

  if (contrasting) {
    grad.addColorStop(0, 'rgba(215, 237, 255, 1)');
    grad.addColorStop(soft ? 0.45 : 0.6, 'rgba(176, 217, 250, 0.9)');
    grad.addColorStop(soft ? 0.78 : 0.85, 'rgba(71, 130, 180, 0.35)');
    grad.addColorStop(1, 'rgba(71, 130, 180, 0)');
  } else {
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(soft ? 0.42 : 0.62, 'rgba(255, 255, 255, 0.88)');
    grad.addColorStop(soft ? 0.76 : 0.88, 'rgba(255, 255, 255, 0.25)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return sprite;
}

export function createSnow(options: SnowOptions): SnowModule {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return { destroy() {} };
  }

  const canvas = document.createElement('canvas');
  canvas.setAttribute('data-snowies-snow', '');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: String(options.zIndex),
  });

  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return { destroy() {} };
  }

  let isContrasting = resolveContrasting(options.contrasting);
  let sharpSprite = createFlakeSprite(isContrasting, false);
  let softSprite = createFlakeSprite(isContrasting, true);

  const refreshContrasting = () => {
    if (options.contrasting !== 'auto') return;
    const next = detectLightBackground();
    if (next !== isContrasting) {
      isContrasting = next;
      sharpSprite = createFlakeSprite(isContrasting, false);
      softSprite = createFlakeSprite(isContrasting, true);
    }
  };

  let width = window.innerWidth;
  let height = window.innerHeight;
  let flakes: Flake[] = [];
  let rafId = 0;
  let lastTime = 0;
  let paused = document.visibilityState === 'hidden';
  let destroyed = false;

  // Smooth interactive pointer breeze
  let targetWind = 0;
  let currentWind = 0;

  const initFlakes = () => {
    const random = createPrng(202611);
    const count = resolveCount(options.density, width);
    const speedMult = Math.max(0.1, options.speed);

    flakes = Array.from({ length: count }, (_, index) => {
      const depth = index % 9;
      const layer: 0 | 1 | 2 = depth < 4 ? 0 : depth < 7 ? 1 : 2;
      const radius =
        layer === 0
          ? 1.4 + (index % 2) * 0.7
          : layer === 1
            ? 2.4 + (index % 3) * 0.8
            : 4.0 + (index % 4) * 1.0;

      const durationSec = (layer === 0 ? 16 : layer === 1 ? 11 : 8) + random() * 6;
      const speedY = ((height + 40) / durationSec) * speedMult;

      return {
        x: random() * width,
        y: random() * (height + 40) - 20,
        radius,
        speedY,
        driftAmp: options.wind ? (18 + random() * 44) * (layer === 2 ? 1.25 : 0.85) : 0,
        driftFreq: 0.35 + random() * 0.55,
        phase: random() * Math.PI * 2,
        opacity: layer === 0 ? 0.38 : layer === 1 ? 0.68 : 0.84,
        layer,
      };
    });
  };

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initFlakes();
  };

  const render = (now: number) => {
    if (destroyed || paused) return;

    if (!lastTime) lastTime = now;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const t = now / 1000;

    if (options.mouseWind) {
      currentWind += (targetWind - currentWind) * Math.min(1, dt * 3.2);
    }

    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.y += f.speedY * dt;

      if (options.mouseWind && Math.abs(currentWind) > 0.002) {
        f.x += currentWind * 58 * (0.45 + f.layer * 0.42) * dt;
        if (f.x < -24) f.x += width + 48;
        else if (f.x > width + 24) f.x -= width + 48;
      }

      const xOffset = options.wind ? Math.sin(t * f.driftFreq + f.phase) * f.driftAmp : 0;
      const drawX = f.x + xOffset;

      if (f.y > height + f.radius * 2) {
        f.y = -f.radius * 2 - 4;
        f.x = (f.x + 137.5) % Math.max(1, width);
      }

      let edgeFade = 1;
      if (f.y < 36) edgeFade = Math.max(0, (f.y + 12) / 48);
      else if (f.y > height - 60) edgeFade = Math.max(0, (height - f.y) / 60);

      ctx.globalAlpha = f.opacity * edgeFade;

      const sprite = f.layer === 2 ? softSprite : sharpSprite;
      if (sprite) {
        const drawSize = f.radius * (f.layer === 2 ? 3.2 : 2.5);
        ctx.drawImage(sprite, drawX - drawSize / 2, f.y - drawSize / 2, drawSize, drawSize);
      } else {
        ctx.fillStyle = isContrasting ? '#d7edff' : '#ffffff';
        ctx.beginPath();
        ctx.arc(drawX, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
    rafId = window.requestAnimationFrame(render);
  };

  const handleVisibility = () => {
    paused = document.visibilityState === 'hidden';
    if (paused) {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = 0;
      lastTime = 0;
    } else if (!destroyed && !rafId) {
      lastTime = 0;
      rafId = window.requestAnimationFrame(render);
    }
  };

  const handlePointerMove = (event: PointerEvent) => {
    targetWind = (event.clientX / Math.max(1, width) - 0.5) * 2;
  };

  const handlePointerLeave = () => {
    targetWind = 0;
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', handleVisibility);

  if (options.mouseWind) {
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', handlePointerLeave, { passive: true });
  }

  let observer: MutationObserver | null = null;
  if (options.contrasting === 'auto' && typeof MutationObserver !== 'undefined') {
    observer = new MutationObserver(refreshContrasting);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'style', 'data-theme'],
    });
    if (document.body) {
      observer.observe(document.body, {
        attributes: true,
        attributeFilter: ['class', 'style', 'data-theme'],
      });
    }
  }

  if (!paused) {
    rafId = window.requestAnimationFrame(render);
  }

  return {
    destroy() {
      destroyed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (options.mouseWind) {
        window.removeEventListener('pointermove', handlePointerMove);
        document.documentElement.removeEventListener('pointerleave', handlePointerLeave);
      }
      observer?.disconnect();
      canvas.remove();
    },
  };
}
