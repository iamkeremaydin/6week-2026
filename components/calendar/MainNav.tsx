"use client";

import { useTranslations } from "next-intl";
import { ViewIcon } from "@/components/icons";
import type { View } from "@/lib/calendar/place";
import { getYears } from "@/lib/calendar/years";

const TABS = ["year", "month", "agenda"] as const;

interface MainNavProps {
  view: View;
  year: number;
  onViewChange: (view: View) => void;
  onYearChange: (year: number) => void;
}

/** The way between the views, and the two years where there are two. In the same place everywhere: at the top, on phones at the bottom. */
export function MainNav({ view, year, onViewChange, onYearChange }: MainNavProps) {
  const t = useTranslations("views");
  const tYears = useTranslations("yearNavigation");
  const years = getYears();

  return (
    <nav className="main-nav" aria-label={t("label")}>
      <div className="switch view-tabs">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            // An open cycle belongs to the year, but is not the page behind this button
            aria-current={view === tab ? "page" : view === "cycle" && tab === "year" ? "true" : undefined}
            onClick={() => onViewChange(tab)}
          >
            <ViewIcon name={tab} />
            {t(tab)}
          </button>
        ))}
      </div>
      {years.length > 1 && (
        <div role="group" aria-label={tYears("label")} className="switch year-switch">
          {years.map((option) => (
            <button key={option} type="button" aria-pressed={option === year} onClick={() => onYearChange(option)}>
              {option}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}
