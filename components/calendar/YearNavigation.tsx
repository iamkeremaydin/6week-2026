"use client";

import { useTranslations } from "next-intl";
import { ChevronIcon } from "@/components/icons";

interface YearNavigationProps {
  year: number;
  onYearChange: (year: number) => void;
  onShowToday: () => void;
}

/** Previous/next year buttons and a shortcut back to the current date. */
export function YearNavigation({ year, onYearChange, onShowToday }: YearNavigationProps) {
  const t = useTranslations("yearNavigation");

  return (
    <div role="group" aria-label={t("label")} className="year-navigation">
      <button
        type="button"
        className="icon-button"
        aria-label={t("previousYear")}
        onClick={() => onYearChange(year - 1)}
      >
        <ChevronIcon direction="left" />
      </button>
      <span role="status">{year}</span>
      <button type="button" className="icon-button" aria-label={t("nextYear")} onClick={() => onYearChange(year + 1)}>
        <ChevronIcon direction="right" />
      </button>
      <button type="button" className="button" onClick={onShowToday}>
        {t("today")}
      </button>
    </div>
  );
}
