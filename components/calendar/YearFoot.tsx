"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useTranslations } from "next-intl";
import { ARCHIVE_URL, getEdition, SOURCE_URL } from "@/lib/address";
import { getYears } from "@/lib/calendar/years";
import { useCycleNaming } from "@/lib/context/CycleNamingContext";

interface YearFootProps {
  year: number;
  /** The button is gone after a reset, so the focus needs another place. */
  onReset: () => void;
}

/**
 * Below the year: where its names are kept, and the way to remove them all. The question takes the place of the note.
 * Where the calendar shows a single year, a link leads to the other one. The last link leads to the code.
 */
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
    const other = String(getYears().find((option) => option !== year) ?? "none");
    return (
      <div
        // Not the note in another form, or "Cancel" would be the button that was pressed, and get no focus of its own
        key="question"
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

  const edition = getEdition();

  return (
    <div key="note" className="year-foot">
      {/* While names cannot be stored, a notice says so, and this would not be true */}
      {status === "saved" && <p>{t("storage")}</p>}
      <div className="year-foot-links">
        {canReset && (
          <button ref={resetRef} type="button" onClick={() => setIsAsking(true)}>
            {t("reset", { year })}
          </button>
        )}
        {edition === "2027" && <a href={ARCHIVE_URL}>{t("otherYear", { year: "2026" })}</a>}
        {/* The front page of the old address knows whether to move on, and takes the names along */}
        {edition === "archive" && <a href={window.location.pathname}>{t("otherYear", { year: "2027" })}</a>}
        <a href={SOURCE_URL} target="_blank" rel="noopener">
          {t("source")}{" "}
          <span className="sr-only">{t("newTab")}</span>
        </a>
      </div>
    </div>
  );
}
