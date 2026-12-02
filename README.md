# ❄️ snowies

Paquete navideño **cero dependencias**, escrito en **TypeScript puro** y optimizado para GPU/batería. Funciona en cualquier proyecto web (HTML, Vue, React, Astro, Next.js, Laravel, etc.).

## Características

- **Nieve en Canvas 2D**: 3 capas de profundidad, sprites pre-renderizados, pausa automática al cambiar de pestaña (`visibilitychange`) y modo `contrasting` para fondos claros.
- **Luces navideñas fijas arriba**: cable SVG, focos con filamento y halo, balanceo suave, iluminación al pasar el mouse y destello al hacer clic (encapsulado en Shadow DOM).
- **Snow Burst en botones**: explosión radial de nieve y cristales `❄` al hacer clic en botones + gorrito de nieve opcional (`[data-snowies-btn]`).
- **Guirnalda SVG opcional**: pino con luces cálidas y esferas.
- **Botón flotante ON/OFF**: encapsulado en Shadow DOM (no lo rompe Tailwind/Bootstrap/Vuetify) con persistencia en `localStorage`.
- **Presets + Programación por fechas**: activa Navidad automáticamente entre fechas (ej. `12-01` a `01-06`).
- **Accesible**: respeta `prefers-reduced-motion: reduce`.

## Instalación

```bash
npm install snowies
```

## Uso rápido (ESM / TypeScript)

```ts
import { createSnowies } from 'snowies';

const snowies = createSnowies({
  preset: 'classic', // 'classic' | 'minimal' | 'festive' | 'light' | 'lights-only' | 'snow-only'
  schedule: { from: '12-01', to: '01-06' }, // opcional: activo solo en temporada
});

// Control programático
snowies.toggle();
snowies.update({ snow: { density: 'heavy', contrasting: true } });
snowies.destroy();
```

## Uso directo por CDN (`<script>`)

```html
<script
  src="https://unpkg.com/snowies"
  data-preset="classic"
  data-from="12-01"
  data-to="01-06"
  defer
></script>
```

## Desarrollo local

```bash
npm install
npm run dev       # Abre el playground interactivo
npm run test      # Ejecuta los tests unitarios
npm run build     # Genera dist/ (ESM, CJS, .d.ts y CDN global)
```

## Licencia

MIT
