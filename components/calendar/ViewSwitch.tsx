"use client";

import { useTranslations } from "next-intl";
import type { DaysView } from "@/lib/calendar/place";

const VIEWS: DaysView[] = ["month", "agenda"];

/** The days as months or as a list. */
export function ViewSwitch({ view, onViewChange }: { view: DaysView; onViewChange: (view: DaysView) => void }) {
  const t = useTranslations("views");

  return (
    <div role="group" aria-label={t("label")} className="pill-switch">
      {VIEWS.map((option) => (
        <button key={option} type="button" aria-pressed={view === option} onClick={() => onViewChange(option)}>
          {t(option)}
        </button>
      ))}
    </div>
  );
}
