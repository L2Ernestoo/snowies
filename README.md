# snowies

Paquete navideño **cero dependencias**, escrito en **TypeScript puro** y optimizado para GPU/batería. Funciona en cualquier proyecto web (HTML, Vue, React, Astro, Next.js, Laravel, etc.).

## Características

- **Nieve en Canvas 2D**: 3 capas de profundidad, sprites pre-renderizados, pausa automática al cambiar de pestaña (`visibilitychange`) y modo `contrasting` para fondos claros.
- **Luces navideñas fijas arriba**: cable SVG, focos con filamento y halo, balanceo suave, iluminación al pasar el mouse y destello al hacer clic (encapsulado en Shadow DOM).
- **Snow Burst en botones**: explosión radial de nieve y cristales SVG al hacer clic en botones.
- **Nieve encima de botones (`buttonSnow`)**: módulo independiente y desactivable con dos estilos orgánicos (`subtle` y `fluffy`) y dos modos: manual por defecto (`data-snowies-snow`) o automático (`mode: 'all'`, respetando `data-snowies-ignore`).
- **Botón flotante ON/OFF discreto y personalizable**: encapsulado en Shadow DOM, modo solo icono por defecto (`variant: 'icon' | 'pill'`), tamaños, temas, icono SVG propio, estilos custom y persistencia en `localStorage`.
- **Presets y programación por fechas**: activa Navidad automáticamente entre fechas (ej. `12-01` a `01-06`).
- **Multi-idioma (`es` / `en`)**: detección automática (`locale: 'auto'`) según `<html lang>` o idioma del navegador, o explícito (`'es'` | `'en'`).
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
  schedule: { from: '12-01', to: '01-06' },
  toggleButton: {
    variant: 'icon', // 'icon' | 'pill'
    size: 'sm', // 'sm' | 'md'
    theme: 'minimal', // 'minimal' | 'dark' | 'light' | 'festive'
  },
});

// Control programático
snowies.toggle();
snowies.update({ snow: { density: 'heavy', contrasting: true } });
snowies.destroy();
```

## Uso directo por CDN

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
