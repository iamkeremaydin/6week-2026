"use client";

import { useLocale, useTranslations } from "next-intl";
import { useCycleNaming } from "@/lib/context/CycleNamingContext";
import type { Block } from "@/lib/calendar/types";
import { getLastDay, getWeekState, type Cycle } from "@/lib/calendar/weeks";
import { formatDateRange, formatShortMonth } from "@/lib/i18n/dateFormats";

interface CycleOverviewProps {
  cycle: Cycle;
  today: Date;
  isCurrent: boolean;
  /** The year ends before the rest week of this cycle. */
  isCutOff: boolean;
  isMatch: (block: Block) => boolean;
  isOpen: boolean;
  controls: string;
  onToggle: () => void;
}

/** One cycle of the year on a phone: its weeks as squares and a circle. Opens the weeks below it. */
export function CycleOverview({ cycle, today, isCurrent, isCutOff, isMatch, isOpen, controls, onToggle }: CycleOverviewProps) {
  const t = useTranslations("year");
  const tCycle = useTranslations("cycle");
  const locale = useLocale();
  const { getCycleName } = useCycleNaming();

  const { cycleNumber, weeks } = cycle;
  const lastDay = getLastDay(weeks[weeks.length - 1]);
  const [from, to] = [weeks[0].start, lastDay].map((date) => formatShortMonth(date, locale));
  const name = getCycleName(cycleNumber);

  return (
    <button type="button" className="cycle-toggle" aria-expanded={isOpen} aria-controls={controls} onClick={onToggle}>
      <span className="cycle-toggle-text">
        <b>{tCycle("name", { number: cycleNumber })}</b>{" "}
        <small>{isCurrent ? t("today") : from === to ? from : `${from}\u2060–\u2060${to}`}</small>
      </span>
      <span className="sr-only">
        {t("cycleDetails", { hasName: String(Boolean(name)), name: name ?? "", range: formatDateRange(weeks[0].start, lastDay, locale) })}
      </span>
      <span className="shapes" aria-hidden="true">
        {weeks.map((block) => (
          <i
            key={block.weekInCycle}
            data-type={block.type}
            data-state={getWeekState(block, today)}
            data-dimmed={!isMatch(block) || undefined}
          />
        ))}
        {isCutOff && <i data-type="rest" data-state="next-year" />}
      </span>
    </button>
  );
}
