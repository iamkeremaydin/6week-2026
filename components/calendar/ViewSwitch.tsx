"use client";

import { useTranslations } from "next-intl";
import type { ViewMode } from "@/lib/calendar/types";

const VIEWS: ViewMode[] = ["timeline", "month", "agenda"];

interface ViewSwitchProps {
  view: ViewMode;
  onViewChange: (view: ViewMode) => void;
}

/** Year, month or agenda. Fixed to the bottom of the screen on phones, within reach of the thumb. */
export function ViewSwitch({ view, onViewChange }: ViewSwitchProps) {
  const t = useTranslations("views");

  return (
    <div className="view-switch">
      <div role="group" aria-label={t("label")} className="segments">
        {VIEWS.map((option) => (
          <button key={option} type="button" aria-pressed={view === option} onClick={() => onViewChange(option)}>
            {t(option)}
          </button>
        ))}
      </div>
    </div>
  );
}
