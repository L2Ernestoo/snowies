export type PlaygroundLang = 'es' | 'en';

export interface PlaygroundCopy {
  title: string;
  subtitle: string;
  themeAria: string;
  btnMarked: string;
  btnNormal: string;
  presets: string;
  modules: string;
  settings: string;
  modSnow: string;
  modMouseWind: string;
  modLights: string;
  modBurst: string;
  modButtonSnow: string;
  modToggle: string;
  lblDensity: string;
  lblContrasting: string;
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
  optContrastAuto: string;
  optContrastFalse: string;
  optContrastTrue: string;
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
}

export const PLAYGROUND_COPY: Record<PlaygroundLang, PlaygroundCopy> = {
  es: {
    title: 'Efectos navideños ligeros para cualquier sitio web.',
    subtitle:
      'TypeScript puro sin dependencias. Nieve en Canvas 2D interactiva, luces fijas arriba con animaciones, explosión de nieve en botones, fechas programables y botón ON/OFF en Shadow DOM.',
    themeAria: 'Cambiar tema claro u oscuro',
    btnMarked: 'Botón marcado (data-snowies-snow)',
    btnNormal: 'Botón normal',
    presets: 'Presets',
    modules: 'Módulos',
    settings: 'Ajustes',
    modSnow: 'Nieve (Canvas 2D)',
    modMouseWind: 'Brisa interactiva con el cursor',
    modLights: 'Luces fijas arriba',
    modBurst: 'Snow burst al hacer clic',
    modButtonSnow: 'Nieve encima de botones',
    modToggle: 'Botón flotante ON/OFF',
    lblDensity: 'Densidad de nieve',
    lblContrasting: 'Contraste de nieve',
    lblPalette: 'Paleta de luces',
    lblLightsAnim: 'Animación de luces',
    lblBackdrop: 'Fondo de luces',
    lblSchedule: 'Fechas activas',
    lblBtnSnowStyle: 'Estilo de nieve en botones',
    lblBtnSnowMode: 'Modo de nieve en botones',
    lblTogglePos: 'Posición del botón',
    lblToggleVariant: 'Estilo del botón',
    lblToggleTheme: 'Tema del botón',
    lblTextOn: 'Texto activo (pill)',
    lblTextOff: 'Texto pausado (pill)',
    tabPrompt: 'AI Prompt',
    optContrastAuto: 'Automático (según fondo)',
    optContrastFalse: 'Blanco (fondos oscuros)',
    optContrastTrue: 'Azul hielo (fondos claros)',
    optAnimTwinkle: 'Parpadeo suave (twinkle)',
    optAnimWave: 'Ola de luz (wave)',
    optAnimSteady: 'Encendidas fijas (steady)',
    optSchedOff: 'Siempre activo',
    optSchedDecJan: '12-01 a 01-06',
    optSchedOut: '07-01 a 07-15 (fuera)',
    optSnowSubtle: 'Sutil y fina (subtle)',
    optSnowFluffy: 'Esponjosa (fluffy)',
    optModeManual: 'Manual (data-snowies-snow)',
    optModeAll: 'Todos los botones (all)',
    optPosBR: 'Abajo derecha',
    optPosBL: 'Abajo izquierda',
    optPosTR: 'Arriba derecha',
    optPosTL: 'Arriba izquierda',
    optToggleIcon: 'Discreto (solo icono)',
    optTogglePill: 'Con etiqueta (pill)',
    copy: 'Copiar',
    copied: 'Copiado',
    copyError: 'Error',
    docsHeading: 'Guía rápida',
    docsInstallTitle: '1. Instalación',
    docsInstallDesc: 'Instala el paquete desde npm o cárgalo directo vía CDN sin bundler.',
    docsButtonsTitle: '2. Nieve en botones',
    docsButtonsDesc:
      'Por defecto es manual: agrega data-snowies-snow a tus botones principales. Si activas mode: "all", usa data-snowies-ignore para excluir botones pequeños.',
    docsPersistTitle: '3. Persistencia y fechas',
    docsPersistDesc:
      'El botón ON/OFF guarda la preferencia del visitante en localStorage (snowies:enabled) automáticamente. Puedes desactivarlo con persist: false o limitar fechas con schedule.',
    docsApiTitle: '4. Textos y API',
    docsApiDesc:
      'Personaliza cualquier etiqueta en tu idioma desde toggleButton y controla la instancia en tiempo real con toggle(), update() o destroy().',
  },
  en: {
    title: 'Lightweight Christmas effects for any website.',
    subtitle:
      'Zero-dependency TypeScript. Interactive Canvas 2D snowfall, animated fixed top lights, button snow bursts, date scheduling, and a customizable Shadow DOM toggle.',
    themeAria: 'Toggle light or dark theme',
    btnMarked: 'Tagged button (data-snowies-snow)',
    btnNormal: 'Regular button',
    presets: 'Presets',
    modules: 'Modules',
    settings: 'Settings',
    modSnow: 'Snowfall (Canvas 2D)',
    modMouseWind: 'Interactive pointer breeze',
    modLights: 'Fixed top lights',
    modBurst: 'Click snow burst',
    modButtonSnow: 'Snow on top of buttons',
    modToggle: 'Floating ON/OFF toggle',
    lblDensity: 'Snow density',
    lblContrasting: 'Snow contrast',
    lblPalette: 'Lights palette',
    lblLightsAnim: 'Lights animation',
    lblBackdrop: 'Lights backdrop',
    lblSchedule: 'Active dates',
    lblBtnSnowStyle: 'Button snow style',
    lblBtnSnowMode: 'Button snow mode',
    lblTogglePos: 'Toggle position',
    lblToggleVariant: 'Toggle style',
    lblToggleTheme: 'Toggle theme',
    lblTextOn: 'Active text (pill)',
    lblTextOff: 'Paused text (pill)',
    tabPrompt: 'AI Prompt',
    optContrastAuto: 'Auto (matches page bg)',
    optContrastFalse: 'White (dark backgrounds)',
    optContrastTrue: 'Ice blue (light backgrounds)',
    optAnimTwinkle: 'Soft twinkle',
    optAnimWave: 'Light wave',
    optAnimSteady: 'Steady glow',
    optSchedOff: 'Always active',
    optSchedDecJan: '12-01 to 01-06',
    optSchedOut: '07-01 to 07-15 (inactive)',
    optSnowSubtle: 'Subtle & fine (subtle)',
    optSnowFluffy: 'Fluffy (fluffy)',
    optModeManual: 'Manual (data-snowies-snow)',
    optModeAll: 'All buttons (all)',
    optPosBR: 'Bottom right',
    optPosBL: 'Bottom left',
    optPosTR: 'Top right',
    optPosTL: 'Top left',
    optToggleIcon: 'Discreet (icon only)',
    optTogglePill: 'Labeled (pill)',
    copy: 'Copy',
    copied: 'Copied',
    copyError: 'Error',
    docsHeading: 'Quick Guide',
    docsInstallTitle: '1. Install',
    docsInstallDesc: 'Install via npm or load directly from a CDN with zero build step.',
    docsButtonsTitle: '2. Button snow',
    docsButtonsDesc:
      'Manual by default: add data-snowies-snow to your primary buttons. When using mode: "all", add data-snowies-ignore to exclude utility or icon buttons.',
    docsPersistTitle: '3. Persistence & schedule',
    docsPersistDesc:
      'The ON/OFF toggle automatically saves the visitor preference in localStorage (snowies:enabled). Disable it with persist: false or restrict active dates with schedule.',
    docsApiTitle: '4. Custom labels & API',
    docsApiDesc:
      'Override any built-in label in your own language via toggleButton and control the instance programmatically with toggle(), update(), or destroy().',
  },
};
