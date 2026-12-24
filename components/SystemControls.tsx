"use client";

import { useTranslations } from "next-intl";
import { ThemeIcon } from "@/components/icons";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

/** Switches the language and the theme. Both choices are stored. */
export function SystemControls() {
  const t = useTranslations("app");
  const { locale, setLocale } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const otherLocale = locale === "tr" ? "en" : "tr";

  return (
    <div className="system-controls">
      {/* Named in the language it leads to, for people who cannot read the current one */}
      <button type="button" className="language-button" lang={otherLocale} onClick={() => setLocale(otherLocale)}>
        {otherLocale === "tr" ? "Türkçe" : "English"}
      </button>
      <button
        type="button"
        className="icon-button"
        aria-label={theme === "dark" ? t("useLightTheme") : t("useDarkTheme")}
        onClick={toggleTheme}
      >
        <ThemeIcon />
      </button>
    </div>
  );
}
