"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useTranslations } from "next-intl";
import { SUPPORTED_YEARS } from "@/lib/calendar/years";
import { useCycleNaming } from "@/lib/context/CycleNamingContext";

interface YearFootProps {
  year: number;
  /** The button is gone after a reset, so the focus needs another place. */
  onReset: () => void;
}

/** Below the year: where its names are kept, and the way to remove them all. The question takes the place of the note. */
export function YearFoot({ year, onReset }: YearFootProps) {
  const t = useTranslations("naming");
  const { nameCount, status, resetNames } = useCycleNaming();
  const [isAsking, setIsAsking] = useState(false);
  const resetRef = useRef<HTMLButtonElement>(null);

  const isDamaged = status === "unreadable";
  const canReset = isDamaged || nameCount > 0;
  // The names can go in another tab
  if (isAsking && !canReset) setIsAsking(false);

  const cancel = () => {
    flushSync(() => setIsAsking(false));
    resetRef.current?.focus();
  };

  if (isAsking) {
    const other = SUPPORTED_YEARS.find((option) => option !== year)!;
    return (
      <div
        role="group"
        aria-labelledby="reset-question"
        className="year-foot"
        data-asking
        onKeyDown={(event) => {
          if (event.key === "Escape") cancel();
        }}
      >
        <p id="reset-question">{t(isDamaged ? "resetAskDamaged" : "resetAsk", { count: nameCount, year, other })}</p>
        <div className="year-foot-answers">
          <button type="button" className="quiet-button" aria-describedby="reset-question" autoFocus onClick={cancel}>
            {t("resetCancel")}
          </button>
          <button
            type="button"
            className="quiet-button"
            onClick={() => {
              setIsAsking(false);
              resetNames();
              onReset();
            }}
          >
            {t("resetConfirm")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="year-foot">
      {/* While names cannot be stored, a notice says so, and this would not be true */}
      {status === "saved" && <p>{t("storage")}</p>}
      {canReset && (
        <button ref={resetRef} type="button" className="year-reset" onClick={() => setIsAsking(true)}>
          {t("reset", { year })}
        </button>
      )}
    </div>
  );
}
