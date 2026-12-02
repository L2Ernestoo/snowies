import type { ResolvedLocale } from '../../src/index';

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
  modContrasting: string;
  modLights: string;
  modBurst: string;
  modButtonSnow: string;
  modToggle: string;
  lblDensity: string;
  lblPalette: string;
  lblBackdrop: string;
  lblSchedule: string;
  lblBtnSnowStyle: string;
  lblBtnSnowMode: string;
  lblToggleVariant: string;
  lblToggleTheme: string;
  optSchedOff: string;
  optSchedDecJan: string;
  optSchedOut: string;
  optSnowSubtle: string;
  optSnowFluffy: string;
  optModeManual: string;
  optModeAll: string;
  optToggleIcon: string;
  optTogglePill: string;
  copy: string;
  copied: string;
  copyError: string;
}

export const PLAYGROUND_COPY: Record<ResolvedLocale, PlaygroundCopy> = {
  es: {
    title: 'Efectos navideños ligeros para cualquier sitio web.',
    subtitle:
      'TypeScript puro sin dependencias. Nieve en Canvas 2D, luces interactivas fijas arriba, explosión de nieve en botones, programación por fechas y control flotante en Shadow DOM.',
    themeAria: 'Cambiar tema claro u oscuro',
    btnMarked: 'Botón marcado (data-snowies-snow)',
    btnNormal: 'Botón normal',
    presets: 'Presets',
    modules: 'Módulos',
    settings: 'Ajustes',
    modSnow: 'Nieve (Canvas 2D)',
    modContrasting: 'Modo contrasting (fondos claros)',
    modLights: 'Luces fijas arriba',
    modBurst: 'Snow burst al hacer clic',
    modButtonSnow: 'Nieve encima de botones',
    modToggle: 'Botón flotante ON/OFF',
    lblDensity: 'Densidad de nieve',
    lblPalette: 'Paleta de luces',
    lblBackdrop: 'Fondo de luces',
    lblSchedule: 'Fechas activas',
    lblBtnSnowStyle: 'Estilo de nieve en botones',
    lblBtnSnowMode: 'Modo de nieve en botones',
    lblToggleVariant: 'Estilo del botón',
    lblToggleTheme: 'Tema del botón',
    optSchedOff: 'Siempre activo',
    optSchedDecJan: '12-01 a 01-06',
    optSchedOut: '07-01 a 07-15 (fuera)',
    optSnowSubtle: 'Sutil y fina (subtle)',
    optSnowFluffy: 'Esponjosa (fluffy)',
    optModeManual: 'Manual (data-snowies-snow)',
    optModeAll: 'Todos los botones (all)',
    optToggleIcon: 'Discreto (solo icono)',
    optTogglePill: 'Con etiqueta (pill)',
    copy: 'Copiar',
    copied: 'Copiado',
    copyError: 'Error',
  },
  en: {
    title: 'Lightweight Christmas effects for any website.',
    subtitle:
      'Zero-dependency TypeScript. Canvas 2D snowfall, interactive fixed top lights, button snow bursts, date scheduling, and a customizable Shadow DOM toggle.',
    themeAria: 'Toggle light or dark theme',
    btnMarked: 'Tagged button (data-snowies-snow)',
    btnNormal: 'Regular button',
    presets: 'Presets',
    modules: 'Modules',
    settings: 'Settings',
    modSnow: 'Snowfall (Canvas 2D)',
    modContrasting: 'Contrasting mode (light backgrounds)',
    modLights: 'Fixed top lights',
    modBurst: 'Click snow burst',
    modButtonSnow: 'Snow on top of buttons',
    modToggle: 'Floating ON/OFF toggle',
    lblDensity: 'Snow density',
    lblPalette: 'Lights palette',
    lblBackdrop: 'Lights backdrop',
    lblSchedule: 'Active dates',
    lblBtnSnowStyle: 'Button snow style',
    lblBtnSnowMode: 'Button snow mode',
    lblToggleVariant: 'Toggle style',
    lblToggleTheme: 'Toggle theme',
    optSchedOff: 'Always active',
    optSchedDecJan: '12-01 to 01-06',
    optSchedOut: '07-01 to 07-15 (inactive)',
    optSnowSubtle: 'Subtle & fine (subtle)',
    optSnowFluffy: 'Fluffy (fluffy)',
    optModeManual: 'Manual (data-snowies-snow)',
    optModeAll: 'All buttons (all)',
    optToggleIcon: 'Discreet (icon only)',
    optTogglePill: 'Labeled (pill)',
    copy: 'Copy',
    copied: 'Copied',
    copyError: 'Error',
  },
};
