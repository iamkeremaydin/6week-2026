"use client";

import { useTranslations } from "next-intl";
import { SUPPORTED_YEARS } from "@/lib/calendar/years";

/** Chooses one of the two years. */
export function YearSwitch({ year, onYearChange }: { year: number; onYearChange: (year: number) => void }) {
  const t = useTranslations("yearNavigation");

  return (
    <div role="group" aria-label={t("label")} className="year-switch">
      {SUPPORTED_YEARS.map((option) => (
        <button key={option} type="button" aria-pressed={option === year} onClick={() => onYearChange(option)}>
          {option}
        </button>
      ))}
    </div>
  );
}
