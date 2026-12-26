"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { countNames } from "@/lib/calendar/cycle-names";
import { useCycleNaming } from "@/lib/context/CycleNamingContext";
import { takeBroughtOver } from "@/lib/transfer";

const SHOWN_FOR = 8000;

interface UndoLineProps {
  year: number;
  /** The button is gone after it was pressed, so the focus needs another place. */
  onUndone: () => void;
}

/**
 * Says what was removed, and offers for a short time to bring it back. It waits while it has the pointer or the keyboard.
 * After a reset of the year it takes the focus, because the button for that is gone.
 * It also says once that names came along from the old address.
 */
export function UndoLine({ year, onUndone }: UndoLineProps) {
  const t = useTranslations("naming");
  const { removed, restoreRemoved, forgetRemoved } = useCycleNaming();
  const [isHeld, setIsHeld] = useState(false);
  const [broughtOver, setBroughtOver] = useState(0);

  useEffect(() => {
    // Screen readers announce only what comes after the page is there
    const timer = setTimeout(() => setBroughtOver(takeBroughtOver()), 300);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!broughtOver) return;
    const timer = setTimeout(() => setBroughtOver(0), SHOWN_FOR);
    return () => clearTimeout(timer);
  }, [broughtOver]);

  useEffect(() => {
    if (!removed || isHeld) return;
    const timer = setTimeout(forgetRemoved, SHOWN_FOR);
    return () => clearTimeout(timer);
  }, [removed, isHeld, forgetRemoved]);

  const count = removed ? countNames(removed.names) : 0;
  const isReset = removed?.cycleNumber === undefined;

  return (
    <div role="status" className="undo-place">
      {broughtOver > 0 && !removed && (
        <p className="undo-line">
          <span>{t("broughtOver", { count: broughtOver })}</span>
        </p>
      )}
      {removed && (
        <p
          key={isReset ? "year" : "name"}
          className="undo-line"
          onPointerEnter={() => setIsHeld(true)}
          onPointerLeave={() => setIsHeld(false)}
          onFocus={(event) => setIsHeld(event.target.matches(":focus-visible"))}
          onBlur={() => setIsHeld(false)}
        >
          <span id="removed-text">
            {removed.cycleNumber === undefined
              ? t("resetDone", { count, year: removed.year })
              : t("removed", {
                  number: removed.cycleNumber,
                  name: removed.names[removed.cycleNumber],
                  year: removed.year === year ? "shown" : String(removed.year),
                })}
          </span>
          {count > 0 && (
            <button
              type="button"
              className="quiet-button"
              aria-describedby="removed-text"
              autoFocus={isReset}
              onClick={() => {
                setIsHeld(false);
                restoreRemoved();
                onUndone();
              }}
            >
              {t("undo")}
            </button>
          )}
        </p>
      )}
    </div>
  );
}
