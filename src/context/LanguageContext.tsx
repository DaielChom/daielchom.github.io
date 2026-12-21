import { useEffect, useMemo, type ReactNode } from 'react';
import type { Language } from '@/types/resume';
import { LanguageContext } from './language';

interface LanguageProviderProps {
  /** The language of this page, read from its path. */
  language: Language;
  /** Goes to the same page in the other language. */
  onChange: (lang: Language) => void;
  children: ReactNode;
}

/** Each language is its own page, so changing it navigates instead of re-rendering. */
export function LanguageProvider({ language, onChange, children }: LanguageProviderProps) {
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo(
    () => ({
      language,
      setLanguage: (next: Language) => {
        if (next !== language) onChange(next);
      },
      toggleLanguage: () => onChange(language === 'es' ? 'en' : 'es'),
    }),
    [language, onChange]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
