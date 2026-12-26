"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useCycleNaming } from "@/lib/context/CycleNamingContext";

const SHOWN_FOR = 8000;

/** Offers for a short time to bring back a name that was removed. It waits while it has the pointer or the focus. */
export function UndoLine({ year }: { year: number }) {
  const t = useTranslations("naming");
  const { removed, restoreName, forgetRemoved } = useCycleNaming();
  const [isHeld, setIsHeld] = useState(false);

  useEffect(() => {
    if (!removed || isHeld) return;
    const timer = setTimeout(forgetRemoved, SHOWN_FOR);
    return () => clearTimeout(timer);
  }, [removed, isHeld, forgetRemoved]);

  return (
    <div role="status" className="undo-place">
      {removed && (
        <p
          className="undo-line"
          onPointerEnter={() => setIsHeld(true)}
          onPointerLeave={() => setIsHeld(false)}
          onFocus={() => setIsHeld(true)}
          onBlur={() => setIsHeld(false)}
        >
          <span>{t("removed", { number: removed.cycleNumber, name: removed.name, year: removed.year === year ? "shown" : String(removed.year) })}</span>
          <button
            type="button"
            className="quiet-button"
            onClick={() => {
              setIsHeld(false);
              restoreName();
            }}
          >
            {t("undo")}
          </button>
        </p>
      )}
    </div>
  );
}
