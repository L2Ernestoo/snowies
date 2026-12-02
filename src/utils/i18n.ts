import type { ResolvedLocale, SnowiesLocale } from '../types';

export interface SnowiesMessages {
  toggleLabelOn: string;
  toggleLabelOff: string;
  toggleTextOn: string;
  toggleTextOff: string;
  lightsAriaLabel: string;
}

export const MESSAGES: Record<ResolvedLocale, SnowiesMessages> = {
  en: {
    toggleLabelOn: 'Disable Christmas effects',
    toggleLabelOff: 'Enable Christmas effects',
    toggleTextOn: 'Holiday',
    toggleTextOff: 'Paused',
    lightsAriaLabel: 'Illuminate Christmas lights',
  },
  es: {
    toggleLabelOn: 'Desactivar efectos navideños',
    toggleLabelOff: 'Activar efectos navideños',
    toggleTextOn: 'Navidad',
    toggleTextOff: 'Pausado',
    lightsAriaLabel: 'Hacer brillar las luces navideñas',
  },
};

export function resolveLocale(locale: SnowiesLocale = 'auto'): ResolvedLocale {
  if (locale === 'es' || locale === 'en') return locale;

  if (typeof document !== 'undefined') {
    const docLang = document.documentElement?.lang?.toLowerCase();
    if (docLang) {
      return docLang.startsWith('es') ? 'es' : 'en';
    }
  }

  if (typeof navigator !== 'undefined' && navigator.language) {
    return navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en';
  }

  return 'en';
}

export function getMessages(locale: SnowiesLocale = 'auto'): SnowiesMessages {
  return MESSAGES[resolveLocale(locale)];
}
