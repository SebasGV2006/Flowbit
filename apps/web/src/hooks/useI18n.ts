import { useState, useCallback, useEffect } from 'react';
import I18n from '../i18n';

export function useI18n() {
  const [locale, setLocale] = useState(() => {
    const saved = localStorage.getItem('i18n_locale');
    if (saved) {
      I18n.locale = saved;
      return saved;
    }
    return I18n.locale;
  });

  const t = useCallback(
    (key: string, defaultValue?: string) => {
      return I18n.t(key) || defaultValue || key;
    },
    []
  );

  const changeLanguage = useCallback((lang: string) => {
    localStorage.setItem('i18n_locale', lang);
    window.location.reload();
  }, []);

  const currentLanguage = locale;

  return { t, changeLanguage, currentLanguage };
}
