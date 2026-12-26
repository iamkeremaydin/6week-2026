"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import en from "@/i18n/locales/en.json";
import tr from "@/i18n/locales/tr.json";
import { getEdition } from "@/lib/address";
import type { Locale } from "@/lib/i18n/dateFormats";
import { localePreference } from "@/lib/preferences";

/** Typed against English, so a missing Turkish text fails the build. */
const MESSAGES: Record<Locale, typeof en> = { en, tr };

/** English ones are also what search engines show, see `lib/seo.ts`. */
const TITLES = { both: "title", archive: "title2026", "2027": "title2027" } as const;

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}

/** A prerendered page cannot know the visitor's language. */
const getServerLocale = () => null;

/**
 * Provides the texts in the visitor's language: the stored choice, or else the browser language.
 * Keeps `<html lang>` in step, which decides how browsers capitalize i/İ and how screen readers speak.
 */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(localePreference.subscribe, localePreference.get, getServerLocale);

  useLayoutEffect(() => {
    if (locale) {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  // Next.js writes the prerendered English title again when it gets to that part of the page, so once is not enough
  useLayoutEffect(() => {
    if (!locale) return;
    const title = MESSAGES[locale].app[TITLES[getEdition()]];
    const keepTitle = () => {
      if (document.title !== title) document.title = title;
    };
    keepTitle();
    const observer = new MutationObserver(keepTitle);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [locale]);

  // Keep the detected language, so it stays the same if the browser language changes
  useEffect(() => {
    if (locale && !localePreference.isStored()) {
      localePreference.set(locale);
    }
  }, [locale]);

  const context = useMemo(() => (locale ? { locale, setLocale: localePreference.set } : undefined), [locale]);

  if (!locale) {
    return null;
  }

  return (
    <LanguageContext.Provider value={context}>
      <NextIntlClientProvider locale={locale} messages={MESSAGES[locale]}>
        {children}
      </NextIntlClientProvider>
    </LanguageContext.Provider>
  );
}
