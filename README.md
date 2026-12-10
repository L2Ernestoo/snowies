# snowies

Zero-dependency, GPU-optimized Christmas effects package for the web written in pure TypeScript. Works with any stack (HTML, React, Vue, Svelte, Astro, Next.js, Laravel, etc.).

Live playground: https://l2ernestoo.github.io/snowies/

## Features

- **Canvas 2D Snowfall**: 4 distinct styles (`classic` bokeh, `fine` delicate dust, `crystals` rotating 6-point sprites, `shimmer` twinkling flakes), optional **interactive bottom snow accumulation** (`accumulate: true` — drifts build up along the bottom edge and scatter like wind when swept with the cursor), automatic pause on hidden tabs (`visibilitychange`), interactive pointer breeze (`mouseWind`), and automatic light/dark background detection (`contrasting: 'auto'`).
- **Animated Fixed Top Lights**: Choose between hanging vintage bulbs (`style: 'classic'`) or slim top-edge sparkling micro-LED fairy lights (`style: 'minimal'`), with 3 animation modes (`twinkle`, `wave`, `steady`), always **click-through (`pointer-events: none`)** so fixed/sticky navbars underneath remain 100% clickable, with optional passive pointer hover glow (`lights.interactive: true | false`).
- **Button Snow Burst**: Radial snow + SVG crystal burst on button clicks via event delegation.
- **Button Snow (`buttonSnow`)**: Independent decorative organic snow resting on top of buttons with 2 styles (`subtle` and `fluffy`) and 2 modes (`manual` via `data-snowies-snow` by default, or `all` with `data-snowies-ignore` opt-out).
- **Optional Holiday Scene (`scene`, off by default)**: Animated minimalist **Santa & reindeer sleigh** gliding across the top with a glittering stardust trail (`santa: true`) and **waving snowmen** resting along the bottom edge (`snowmen: true`), isolated in Shadow DOM and always `pointer-events: none`.
- **Discreet & Customizable Floating Toggle + Right-Click Settings Menu**: Shadow DOM button (`variant: 'icon' | 'pill'`, `position`, `size`, `theme`, custom SVG `icon`, custom labels, `style` overrides) with a built-in **right-click / mobile long-press settings popover** (`menu: true` by default) letting visitors toggle snow/lights/bursts/button-snow, adjust density/animation/palette/style, or reset — persisted automatically in `localStorage`.
- **Presets & Date Scheduling**: Built-in presets (`classic`, `festive`, `minimal`, `light`, `lights-only`, `snow-only`) and optional active date window (`schedule: { from: '12-01', to: '01-06' }`).
- **Accessible**: Respects `prefers-reduced-motion: reduce`.

## Install

```bash
npm install snowies
```

## Quick Start (ESM / TypeScript)

```ts
import { createSnowies } from 'snowies';

const snowies = createSnowies({
  preset: 'classic',
  snow: { contrasting: 'auto', mouseWind: true },
  lights: { animation: 'wave', interactive: true },
  buttonSnow: { enabled: true, mode: 'manual', style: 'subtle' },
  toggleButton: {
    position: 'bottom-right',
    variant: 'icon',
    // Override any built-in text in your own language:
    textOn: 'Holiday',
    textOff: 'Paused',
    labelOn: 'Disable Christmas effects',
    labelOff: 'Enable Christmas effects',
  },
  schedule: { from: '12-01', to: '01-06' },
});

// Programmatic control
snowies.toggle();
snowies.update({ snow: { density: 'heavy' } });
snowies.destroy();
```

## Localization (Tree-Shakeable Locales)

English is the default in the core bundle (0 extra bytes). Ready-made locales (`es`, `pt`, `fr`, `de`) are available as separate subpaths so they are only bundled when imported:

```ts
import { createSnowies } from 'snowies';
import { es } from 'snowies/locales/es'; // also: pt, fr, de

const snowies = createSnowies({
  preset: 'classic',
  labels: es,
});

// Multi-language apps: switch language at runtime
snowies.update({ labels: undefined }); // back to English
snowies.update({ labels: { snow: 'Neige', reset: 'Réinitialiser' } }); // partial override
```

## Direct CDN Usage

```html
<script
  src="https://unpkg.com/snowies"
  data-preset="classic"
  data-lights-animation="wave"
  data-toggle-position="bottom-left"
  data-from="12-01"
  data-to="01-06"
  defer
></script>
```

## Local Development

```bash
npm install
npm run dev       # Start interactive playground
npm run test      # Run unit tests
npm run build     # Build dist/ (ESM, CJS, .d.ts, and CDN global)
```

## Support

If `snowies` saved you time or brought holiday joy to your project, you can support its maintenance via [GitHub Sponsors](https://github.com/sponsors/L2Ernestoo).

## License

MIT
