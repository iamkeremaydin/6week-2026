"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { PencilIcon } from "@/components/icons";
import { useCycleText } from "@/hooks/useCycleText";
import type { Block } from "@/lib/calendar/types";
import { getLastDay } from "@/lib/calendar/weeks";
import { useCycleNaming } from "@/lib/context/CycleNamingContext";
import { formatDateRange } from "@/lib/i18n/dateFormats";

/**
 * The name of a cycle, which is also the button to change it.
 * Enter or leaving the field saves, Escape cancels, and an empty field changes nothing.
 */
export function CycleName({ cycleNumber, weeks }: { cycleNumber: number; weeks: Block[] }) {
  const t = useTranslations("naming");
  const tCycle = useTranslations("cycle");
  const locale = useLocale();
  const { getCycleName, setCycleName } = useCycleNaming();
  const { getCycleTitle } = useCycleText();
  const [draft, setDraft] = useState<string | null>(null);
  const shouldRestoreFocus = useRef(false);

  const name = getCycleName(cycleNumber);
  const range = formatDateRange(weeks[0].start, getLastDay(weeks[weeks.length - 1]), locale, { short: true });

  const save = () => {
    if (draft?.trim()) {
      setCycleName(cycleNumber, draft.trim());
    }
    setDraft(null);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      event.preventDefault();
      shouldRestoreFocus.current = true;
      save();
    } else if (event.key === "Escape") {
      shouldRestoreFocus.current = true;
      setDraft(null);
    }
  };

  if (draft !== null) {
    return (
      <div className="cycle-name">
        <input
          type="text"
          className="cycle-input"
          aria-label={t("label", { number: cycleNumber })}
          placeholder={t("placeholder")}
          enterKeyHint="done"
          autoComplete="off"
          autoFocus
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={save}
          onKeyDown={handleKeyDown}
        />
      </div>
    );
  }

  return (
    <h3 className="cycle-name">
      <button
        type="button"
        ref={(button) => {
          if (button && shouldRestoreFocus.current) {
            shouldRestoreFocus.current = false;
            button.focus();
          }
        }}
        onClick={() => setDraft(name ?? "")}
      >
        <span className="cycle-title">
          {getCycleTitle(cycleNumber)}
          <PencilIcon />
        </span>{" "}
        <span className="cycle-dates">
          {name ? tCycle("numberAndDates", { number: cycleNumber, range }) : range}
        </span>
        <span className="sr-only">. {t("rename")}</span>
      </button>
    </h3>
  );
}
