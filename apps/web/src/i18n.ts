import { I18n } from 'i18n-js';
import esLocale from './locales/es.json';
import enLocale from './locales/en.json';

const i18n = new I18n({
  es: esLocale,
  en: enLocale,
});

// Detecta el idioma del navegador
const deviceLanguage = navigator.language.split('-')[0];
i18n.locale = ['es', 'en'].includes(deviceLanguage) ? deviceLanguage : 'es';
i18n.defaultLocale = 'es';
i18n.enableFallback = true;

export default i18n;
