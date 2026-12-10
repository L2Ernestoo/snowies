export type PlaygroundLang = 'es' | 'en';

export interface PlaygroundCopy {
  title: string;
  subtitle: string;
  meta: string;
  themeAria: string;
  previewTitle: string;
  previewHint: string;
  btnMarked: string;
  btnNormal: string;
  presets: string;
  modules: string;
  settings: string;
  secSnow: string;
  secLights: string;
  secButtons: string;
  secToggle: string;
  secSchedule: string;
  modSnow: string;
  modSnowAccumulate: string;
  modMouseWind: string;
  modLights: string;
  modLightsInteractive: string;
  modBurst: string;
  modButtonSnow: string;
  modSanta: string;
  modSnowmen: string;
  modToggle: string;
  modToggleMenu: string;
  lblSnowStyle: string;
  lblDensity: string;
  lblContrasting: string;
  lblLightsStyle: string;
  lblPalette: string;
  lblLightsAnim: string;
  lblBackdrop: string;
  lblSchedule: string;
  lblBtnSnowStyle: string;
  lblBtnSnowMode: string;
  lblTogglePos: string;
  lblToggleVariant: string;
  lblToggleTheme: string;
  lblTextOn: string;
  lblTextOff: string;
  tabPrompt: string;
  optSnowClassic: string;
  optSnowFine: string;
  optSnowCrystals: string;
  optSnowShimmer: string;
  optContrastAuto: string;
  optContrastFalse: string;
  optContrastTrue: string;
  optLightsClassic: string;
  optLightsMinimal: string;
  optAnimTwinkle: string;
  optAnimWave: string;
  optAnimSteady: string;
  optSchedOff: string;
  optSchedDecJan: string;
  optSchedOut: string;
  optSnowSubtle: string;
  optSnowFluffy: string;
  optModeManual: string;
  optModeAll: string;
  optPosBR: string;
  optPosBL: string;
  optPosTR: string;
  optPosTL: string;
  optToggleIcon: string;
  optTogglePill: string;
  copy: string;
  copied: string;
  copyError: string;
  docsHeading: string;
  docsInstallTitle: string;
  docsInstallDesc: string;
  docsButtonsTitle: string;
  docsButtonsDesc: string;
  docsPersistTitle: string;
  docsPersistDesc: string;
  docsApiTitle: string;
  docsApiDesc: string;
  sponsor: string;
}

export const PLAYGROUND_COPY: Record<PlaygroundLang, PlaygroundCopy> = {
  es: {
    title: 'Efectos navideños ligeros para cualquier sitio web.',
    subtitle:
      'Nieve en Canvas 2D interactiva, luces fijas arriba con animaciones, explosión de nieve en botones, programación por fechas y control ON/OFF aislado en Shadow DOM.',
    meta: '0 dependencias · ~12.5 KB gzip · TypeScript · Shadow DOM',
    themeAria: 'Cambiar tema claro u oscuro',
    previewTitle: 'Prueba en vivo',
    previewHint:
      'Haz clic en los botones para el burst o clic derecho en el botón flotante para abrir sus ajustes.',
    btnMarked: 'Botón con nieve',
    btnNormal: 'Botón normal',
    presets: 'Presets',
    modules: 'Módulos',
    settings: 'Personalización',
    secSnow: 'Nieve',
    secLights: 'Luces',
    secButtons: 'Botones',
    secToggle: 'Botón flotante',
    secSchedule: 'Programación por fechas',
    modSnow: 'Nieve (Canvas 2D)',
    modSnowAccumulate: 'Acumular nieve abajo (interactiva)',
    modMouseWind: 'Brisa reactiva al cursor',
    modLights: 'Luces fijas arriba',
    modLightsInteractive: 'Brillo de luces al pasar el cursor',
    modBurst: 'Snow burst al hacer clic',
    modButtonSnow: 'Nieve encima de botones',
    modSanta: 'Trineo de Santa con renos',
    modSnowmen: 'Muñecos de nieve abajo',
    modToggle: 'Botón flotante ON/OFF',
    modToggleMenu: 'Menú de ajustes (clic derecho)',
    lblSnowStyle: 'Estilo',
    lblDensity: 'Densidad',
    lblContrasting: 'Contraste',
    lblLightsStyle: 'Estilo',
    lblPalette: 'Paleta',
    lblLightsAnim: 'Animación',
    lblBackdrop: 'Fondo',
    lblSchedule: 'Ventana activa',
    lblBtnSnowStyle: 'Estilo',
    lblBtnSnowMode: 'Aplicación',
    lblTogglePos: 'Posición',
    lblToggleVariant: 'Formato',
    lblToggleTheme: 'Tema',
    lblTextOn: 'Texto activo',
    lblTextOff: 'Texto pausado',
    tabPrompt: 'AI Prompt',
    optSnowClassic: 'Clásica',
    optSnowFine: 'Polvo fino (fine)',
    optSnowCrystals: 'Cristales (crystals)',
    optSnowShimmer: 'Destello (shimmer)',
    optContrastAuto: 'Automático',
    optContrastFalse: 'Blanco (oscuro)',
    optContrastTrue: 'Azul hielo (claro)',
    optLightsClassic: 'Focos clásicos',
    optLightsMinimal: 'Micro-LEDs minimal',
    optAnimTwinkle: 'Parpadeo',
    optAnimWave: 'Ola de luz',
    optAnimSteady: 'Fijas',
    optSchedOff: 'Siempre activo',
    optSchedDecJan: '12-01 a 01-06 (Navidad)',
    optSchedOut: '07-01 a 07-15 (fuera de rango)',
    optSnowSubtle: 'Sutil y fina',
    optSnowFluffy: 'Esponjosa',
    optModeManual: 'Manual (data-snowies-snow)',
    optModeAll: 'Todos los botones',
    optPosBR: 'Abajo derecha',
    optPosBL: 'Abajo izquierda',
    optPosTR: 'Arriba derecha',
    optPosTL: 'Arriba izquierda',
    optToggleIcon: 'Solo icono',
    optTogglePill: 'Con texto',
    copy: 'Copiar',
    copied: 'Copiado',
    copyError: 'Error',
    docsHeading: 'Guía rápida',
    docsInstallTitle: '1. Instalación',
    docsInstallDesc: 'Instala desde npm o cárgalo directo vía CDN sin bundler.',
    docsButtonsTitle: '2. Nieve en botones',
    docsButtonsDesc:
      'Manual por defecto: agrega data-snowies-snow en tus botones principales. En mode: "all", usa data-snowies-ignore para excluir botones pequeños.',
    docsPersistTitle: '3. Persistencia y fechas',
    docsPersistDesc:
      'El botón ON/OFF recuerda la elección del visitante en localStorage (snowies:enabled). Puedes desactivarlo con persist: false o usar schedule.',
    docsApiTitle: '4. Idiomas y API',
    docsApiDesc:
      'Inglés por defecto. Importa locales tree-shakeables (es, pt, fr, de) o pasa labels personalizados; cambia de idioma en vivo con update({ labels }).',
    sponsor: 'Patrocinar',
  },
  en: {
    title: 'Lightweight Christmas effects for any website.',
    subtitle:
      'Interactive Canvas 2D snowfall, animated fixed top lights, button snow bursts, date scheduling, and an isolated Shadow DOM toggle.',
    meta: '0 dependencies · ~12.5 KB gzip · TypeScript · Shadow DOM',
    themeAria: 'Toggle light or dark theme',
    previewTitle: 'Live preview',
    previewHint:
      'Click buttons for snow bursts, or right-click the floating toggle button to open user settings.',
    btnMarked: 'Snow-capped button',
    btnNormal: 'Regular button',
    presets: 'Presets',
    modules: 'Modules',
    settings: 'Customization',
    secSnow: 'Snowfall',
    secLights: 'Lights',
    secButtons: 'Buttons',
    secToggle: 'Floating toggle',
    secSchedule: 'Date schedule',
    modSnow: 'Snowfall (Canvas 2D)',
    modSnowAccumulate: 'Accumulate snow at bottom (interactive)',
    modMouseWind: 'Interactive pointer breeze',
    modLights: 'Fixed top lights',
    modLightsInteractive: 'Interactive lights hover glow',
    modBurst: 'Click snow burst',
    modButtonSnow: 'Snow on top of buttons',
    modSanta: 'Santa & reindeer sleigh',
    modSnowmen: 'Waving snowmen at bottom',
    modToggle: 'Floating ON/OFF toggle',
    modToggleMenu: 'Right-click settings menu',
    lblSnowStyle: 'Style',
    lblDensity: 'Density',
    lblContrasting: 'Contrast',
    lblLightsStyle: 'Style',
    lblPalette: 'Palette',
    lblLightsAnim: 'Animation',
    lblBackdrop: 'Backdrop',
    lblSchedule: 'Active window',
    lblBtnSnowStyle: 'Style',
    lblBtnSnowMode: 'Target mode',
    lblTogglePos: 'Position',
    lblToggleVariant: 'Variant',
    lblToggleTheme: 'Theme',
    lblTextOn: 'Active label',
    lblTextOff: 'Paused label',
    tabPrompt: 'AI Prompt',
    optSnowClassic: 'Classic',
    optSnowFine: 'Fine dust',
    optSnowCrystals: 'Crystals',
    optSnowShimmer: 'Shimmer',
    optContrastAuto: 'Auto',
    optContrastFalse: 'White (dark bg)',
    optContrastTrue: 'Ice blue (light bg)',
    optLightsClassic: 'Classic bulbs',
    optLightsMinimal: 'Minimal micro-LEDs',
    optAnimTwinkle: 'Twinkle',
    optAnimWave: 'Wave',
    optAnimSteady: 'Steady',
    optSchedOff: 'Always active',
    optSchedDecJan: '12-01 to 01-06 (Holiday)',
    optSchedOut: '07-01 to 07-15 (inactive)',
    optSnowSubtle: 'Subtle & fine',
    optSnowFluffy: 'Fluffy',
    optModeManual: 'Manual (data-snowies-snow)',
    optModeAll: 'All buttons',
    optPosBR: 'Bottom right',
    optPosBL: 'Bottom left',
    optPosTR: 'Top right',
    optPosTL: 'Top left',
    optToggleIcon: 'Icon only',
    optTogglePill: 'With label',
    copy: 'Copy',
    copied: 'Copied',
    copyError: 'Error',
    docsHeading: 'Quick Guide',
    docsInstallTitle: '1. Install',
    docsInstallDesc: 'Install via npm or load directly from a CDN with zero build step.',
    docsButtonsTitle: '2. Button snow',
    docsButtonsDesc:
      'Manual by default: add data-snowies-snow to primary CTA buttons. When using mode: "all", add data-snowies-ignore to exclude icon or utility buttons.',
    docsPersistTitle: '3. Persistence & schedule',
    docsPersistDesc:
      'The ON/OFF toggle saves the visitor preference in localStorage (snowies:enabled). Disable with persist: false or restrict dates with schedule.',
    docsApiTitle: '4. Locales & API',
    docsApiDesc:
      'English by default. Import tree-shakeable locales (es, pt, fr, de) or pass custom labels; switch languages at runtime with update({ labels }).',
    sponsor: 'Sponsor',
  },
};
