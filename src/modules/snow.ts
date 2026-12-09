import type { SnowContrasting, SnowDensity, SnowOptions, SnowStyle } from '../types';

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
  twinkleFreq: number;
  rot: number;
  rotSpeed: number;
  opacity: number;
  layer: 0 | 1 | 2;
  isCrystal: boolean;
}

interface PowderPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  decay: number;
}

const PILE_STEP = 4;

const DENSITY_MAP: Record<'light' | 'medium' | 'heavy', number> = {
  light: 48,
  medium: 90,
  heavy: 150,
};

function resolveCount(density: SnowDensity, viewportWidth: number, style: SnowStyle): number {
  const base =
    typeof density === 'number'
      ? Math.max(0, Math.min(400, Math.round(density)))
      : (DENSITY_MAP[density] ?? 90);
  const styleMult = style === 'fine' ? 1.25 : style === 'crystals' ? 0.85 : 1;
  const adjusted = Math.round(base * styleMult);
  return viewportWidth <= 640 ? Math.max(12, Math.round(adjusted * 0.53)) : adjusted;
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
    grad.addColorStop(0, 'rgba(200, 230, 255, 1)');
    grad.addColorStop(soft ? 0.45 : 0.6, 'rgba(148, 200, 245, 0.9)');
    grad.addColorStop(soft ? 0.78 : 0.85, 'rgba(71, 130, 180, 0.32)');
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

function createCrystalSprite(contrasting: boolean): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const size = 28;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const ctx = sprite.getContext('2d');
  if (!ctx) return null;

  const half = size / 2;
  const r = half - 2.5;

  ctx.translate(half, half);
  ctx.strokeStyle = contrasting ? '#5b9bd5' : '#ffffff';
  ctx.lineWidth = 1.35;
  ctx.lineCap = 'round';

  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r, 0);
    ctx.stroke();

    const b = r * 0.56;
    const arm = r * 0.28;
    ctx.beginPath();
    ctx.moveTo(b, 0);
    ctx.lineTo(b + arm * 0.72, arm * 0.72);
    ctx.moveTo(b, 0);
    ctx.lineTo(b + arm * 0.72, -arm * 0.72);
    ctx.moveTo(-b, 0);
    ctx.lineTo(-b - arm * 0.72, arm * 0.72);
    ctx.moveTo(-b, 0);
    ctx.lineTo(-b - arm * 0.72, -arm * 0.72);
    ctx.stroke();

    ctx.rotate(Math.PI / 3);
  }

  return sprite;
}

export function createSnow(options: SnowOptions): SnowModule {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return { destroy() {} };
  }

  const snowStyle: SnowStyle = options.style ?? 'classic';
  const accumulate = Boolean(options.accumulate);
  const maxPileHeight = Math.max(8, Math.min(120, options.maxPileHeight ?? 36));

  const canvas = document.createElement('canvas');
  canvas.setAttribute('data-snowies-snow', '');
  canvas.setAttribute('data-style', snowStyle);
  canvas.setAttribute('data-accumulate', accumulate ? 'true' : 'false');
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
  let crystalSprite = snowStyle === 'crystals' ? createCrystalSprite(isContrasting) : null;

  const refreshContrasting = () => {
    if (options.contrasting !== 'auto') return;
    const next = detectLightBackground();
    if (next !== isContrasting) {
      isContrasting = next;
      sharpSprite = createFlakeSprite(isContrasting, false);
      softSprite = createFlakeSprite(isContrasting, true);
      if (snowStyle === 'crystals') {
        crystalSprite = createCrystalSprite(isContrasting);
      }
    }
  };

  let width = window.innerWidth;
  let height = window.innerHeight;
  let flakes: Flake[] = [];
  let rafId = 0;
  let lastTime = 0;
  let paused = document.visibilityState === 'hidden';
  let destroyed = false;

  let targetWind = 0;
  let currentWind = 0;

  // Bottom accumulation state (only allocated when accumulate is true)
  let pileCols = 0;
  let pile: Float32Array | null = null;
  let puffs: PowderPuff[] = [];
  let prevPointerX = -999;
  let prevPointerY = -999;

  const initPile = () => {
    if (!accumulate) {
      pile = null;
      pileCols = 0;
      puffs = [];
      return;
    }
    pileCols = Math.ceil(width / PILE_STEP) + 1;
    pile = new Float32Array(pileCols);
    // Subtle organic starter drift so the bottom snow bank is immediately visible
    const starterBase = Math.min(8, maxPileHeight * 0.22);
    for (let i = 0; i < pileCols; i++) {
      const t = i / Math.max(1, pileCols);
      pile[i] =
        starterBase +
        Math.sin(t * Math.PI * 3.4) * (starterBase * 0.35) +
        Math.sin(t * Math.PI * 8.1 + 1.1) * (starterBase * 0.16);
    }
  };

  const addSnowAt = (x: number, amount: number) => {
    if (!pile || pileCols === 0) return;
    const center = Math.floor(x / PILE_STEP);
    for (let dx = -3; dx <= 3; dx++) {
      const idx = center + dx;
      if (idx < 0 || idx >= pileCols) continue;
      const weight = Math.exp(-(dx * dx) / 4.5);
      pile[idx] = Math.min(maxPileHeight, pile[idx] + amount * weight);
    }
  };

  const relaxPile = () => {
    if (!pile || pileCols < 3) return;
    for (let i = 1; i < pileCols - 1; i++) {
      const avg = (pile[i - 1] + pile[i] * 2 + pile[i + 1]) * 0.25;
      pile[i] += (avg - pile[i]) * 0.08;
    }
  };

  const sweepSnow = (x: number, y: number, vx: number, vy: number) => {
    if (!pile || pileCols === 0) return;
    const speed = Math.hypot(vx, vy);
    if (speed < 1.2) return;

    const col = Math.floor(x / PILE_STEP);
    if (col < 0 || col >= pileCols) return;

    const surfaceY = height - pile[col];
    if (y < surfaceY - 38) return;

    const radius = 8;
    const dir = vx >= 0 ? 1 : -1;
    const strength = Math.min(1, speed / 22);
    let displaced = 0;

    for (let dx = -radius; dx <= radius; dx++) {
      const idx = col + dx;
      if (idx < 0 || idx >= pileCols) continue;
      const falloff = Math.cos((dx / radius) * (Math.PI / 2));
      const remove = Math.min(pile[idx], falloff * strength * 4.2);
      if (remove > 0.05) {
        pile[idx] -= remove;
        displaced += remove;
        const targetIdx = idx + dir * 4;
        if (targetIdx >= 0 && targetIdx < pileCols) {
          pile[targetIdx] = Math.min(maxPileHeight, pile[targetIdx] + remove * 0.32);
        }
      }
    }

    const puffCount = Math.min(8, Math.ceil(displaced * 0.45));
    for (let p = 0; p < puffCount; p++) {
      if (puffs.length >= 160) break;
      puffs.push({
        x: x + (Math.random() - 0.5) * 26,
        y: Math.min(height - 3, surfaceY + (Math.random() - 0.5) * 8),
        vx: vx * (0.28 + Math.random() * 0.35) + (Math.random() - 0.5) * 45,
        vy: -36 - Math.random() * 64 - Math.min(42, speed * 1.3),
        r: 1.0 + Math.random() * 1.7,
        life: 1,
        decay: 0.78 + Math.random() * 0.65,
      });
    }
  };

  const drawPile = () => {
    if (!pile || pileCols < 2) return;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, height - pile[0]);

    for (let i = 1; i < pileCols - 1; i++) {
      const xc = i * PILE_STEP;
      const yc = height - pile[i];
      const xn = (i + 1) * PILE_STEP;
      const yn = height - pile[i + 1];
      ctx.quadraticCurveTo(xc, yc, (xc + xn) * 0.5, (yc + yn) * 0.5);
    }

    ctx.lineTo(width, height - pile[pileCols - 1]);
    ctx.lineTo(width, height);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, height - maxPileHeight, 0, height);
    if (isContrasting) {
      grad.addColorStop(0, 'rgba(218, 236, 252, 0.94)');
      grad.addColorStop(0.55, 'rgba(235, 245, 255, 0.97)');
      grad.addColorStop(1, 'rgba(205, 226, 245, 0.98)');
    } else {
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.94)');
      grad.addColorStop(0.6, 'rgba(232, 243, 255, 0.9)');
      grad.addColorStop(1, 'rgba(198, 220, 242, 0.94)');
    }

    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = isContrasting
      ? 'rgba(120, 172, 218, 0.5)'
      : 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();
  };

  const initFlakes = () => {
    const random = createPrng(202611);
    const count = resolveCount(options.density, width, snowStyle);
    const speedMult = Math.max(0.1, options.speed);

    flakes = Array.from({ length: count }, (_, index) => {
      const depth = index % 9;
      const layer: 0 | 1 | 2 = depth < 4 ? 0 : depth < 7 ? 1 : 2;
      let radius: number;
      let durationSec: number;
      let opacity: number;
      let isCrystal = false;

      if (snowStyle === 'fine') {
        radius =
          layer === 0
            ? 0.65 + random() * 0.45
            : layer === 1
              ? 1.1 + random() * 0.55
              : 1.65 + random() * 0.6;
        durationSec = (layer === 0 ? 22 : layer === 1 ? 16 : 12) + random() * 7;
        opacity = layer === 0 ? 0.3 : layer === 1 ? 0.54 : 0.78;
      } else if (snowStyle === 'crystals') {
        isCrystal = index % 3 === 0;
        radius = isCrystal ? 3.2 + random() * 2.6 : 0.8 + random() * 0.9;
        durationSec = (isCrystal ? 14 : 18) + random() * 8;
        opacity = isCrystal ? 0.42 + random() * 0.36 : 0.32 + random() * 0.34;
      } else if (snowStyle === 'shimmer') {
        radius =
          layer === 0
            ? 0.8 + random() * 0.45
            : layer === 1
              ? 1.35 + random() * 0.6
              : 2.0 + random() * 0.7;
        durationSec = (layer === 0 ? 20 : layer === 1 ? 15 : 11) + random() * 6;
        opacity = layer === 0 ? 0.35 : layer === 1 ? 0.62 : 0.86;
      } else {
        radius =
          layer === 0
            ? 1.4 + (index % 2) * 0.7
            : layer === 1
              ? 2.4 + (index % 3) * 0.8
              : 4.0 + (index % 4) * 1.0;
        durationSec = (layer === 0 ? 16 : layer === 1 ? 11 : 8) + random() * 6;
        opacity = layer === 0 ? 0.38 : layer === 1 ? 0.68 : 0.84;
      }

      const speedY = ((height + 40) / durationSec) * speedMult;

      return {
        x: random() * width,
        y: random() * (height + 40) - 20,
        radius,
        speedY,
        driftAmp: options.wind
          ? (16 + random() * 38) * (snowStyle === 'fine' ? 0.7 : layer === 2 ? 1.2 : 0.85)
          : 0,
        driftFreq: 0.32 + random() * 0.52,
        phase: random() * Math.PI * 2,
        twinkleFreq: 1.4 + random() * 2.4,
        rot: random() * Math.PI,
        rotSpeed: (random() - 0.5) * 0.45,
        opacity,
        layer,
        isCrystal,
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
    initPile();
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
      if (f.isCrystal) f.rot += f.rotSpeed * dt;

      if (options.mouseWind && Math.abs(currentWind) > 0.002) {
        f.x += currentWind * 58 * (0.45 + f.layer * 0.42) * dt;
        if (f.x < -24) f.x += width + 48;
        else if (f.x > width + 24) f.x -= width + 48;
      }

      const xOffset = options.wind ? Math.sin(t * f.driftFreq + f.phase) * f.driftAmp : 0;
      const drawX = f.x + xOffset;

      if (pile && pileCols > 0) {
        const col = Math.max(0, Math.min(pileCols - 1, Math.floor(drawX / PILE_STEP)));
        if (f.y >= height - pile[col]) {
          addSnowAt(drawX, Math.max(0.2, f.radius * 0.22));
          f.y = -f.radius * 2 - 4;
          f.x = (f.x + 137.5) % Math.max(1, width);
          continue;
        }
      } else if (f.y > height + f.radius * 2) {
        f.y = -f.radius * 2 - 4;
        f.x = (f.x + 137.5) % Math.max(1, width);
      }

      let edgeFade = 1;
      if (f.y < 36) edgeFade = Math.max(0, (f.y + 12) / 48);
      else if (!pile && f.y > height - 60) edgeFade = Math.max(0, (height - f.y) / 60);

      let alpha = f.opacity * edgeFade;
      if (snowStyle === 'shimmer') {
        const pulse = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(t * f.twinkleFreq + f.phase));
        alpha *= pulse;
      }

      ctx.globalAlpha = alpha;

      if (snowStyle === 'crystals' && f.isCrystal && crystalSprite) {
        const drawSize = f.radius * 2.2;
        ctx.save();
        ctx.translate(drawX, f.y);
        ctx.rotate(f.rot);
        ctx.drawImage(crystalSprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
        ctx.restore();
      } else if (snowStyle === 'fine' || snowStyle === 'shimmer') {
        if (sharpSprite) {
          const drawSize = f.radius * 2.4;
          ctx.drawImage(sharpSprite, drawX - drawSize / 2, f.y - drawSize / 2, drawSize, drawSize);
        }
        if (snowStyle === 'shimmer' && f.layer === 2 && alpha > 0.58) {
          ctx.strokeStyle = isContrasting
            ? 'rgba(91, 155, 213, 0.75)'
            : 'rgba(255, 255, 255, 0.85)';
          ctx.lineWidth = 0.7;
          const arm = f.radius * 2.1;
          ctx.beginPath();
          ctx.moveTo(drawX - arm, f.y);
          ctx.lineTo(drawX + arm, f.y);
          ctx.moveTo(drawX, f.y - arm);
          ctx.lineTo(drawX, f.y + arm);
          ctx.stroke();
        }
      } else {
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
    }

    if (pile) {
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.vy += 175 * dt;
        p.vx *= 0.985;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= p.decay * dt;

        const col = Math.max(0, Math.min(pileCols - 1, Math.floor(p.x / PILE_STEP)));
        if (p.vy > 0 && p.y >= height - pile[col]) {
          addSnowAt(p.x, p.r * 0.2);
          puffs.splice(i, 1);
          continue;
        }
        if (p.life <= 0) {
          puffs.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(0, p.life * 0.9);
        if (sharpSprite) {
          const s = p.r * 2.5;
          ctx.drawImage(sharpSprite, p.x - s / 2, p.y - s / 2, s, s);
        }
      }

      ctx.globalAlpha = 1;
      relaxPile();
      drawPile();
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
    if (options.mouseWind) {
      targetWind = (event.clientX / Math.max(1, width) - 0.5) * 2;
    }
    if (accumulate) {
      if (prevPointerX !== -999) {
        sweepSnow(
          event.clientX,
          event.clientY,
          event.clientX - prevPointerX,
          event.clientY - prevPointerY,
        );
      }
      prevPointerX = event.clientX;
      prevPointerY = event.clientY;
    }
  };

  const handlePointerLeave = () => {
    targetWind = 0;
    prevPointerX = -999;
    prevPointerY = -999;
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', handleVisibility);

  const needsPointer = options.mouseWind || accumulate;
  if (needsPointer) {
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
      if (needsPointer) {
        window.removeEventListener('pointermove', handlePointerMove);
        document.documentElement.removeEventListener('pointerleave', handlePointerLeave);
      }
      observer?.disconnect();
      canvas.remove();
    },
  };
}
