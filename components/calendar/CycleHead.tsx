"use client";

import type { ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ChevronIcon } from "@/components/icons";
import { getCycleRange, isCycleOver, type Cycle } from "@/lib/calendar/weeks";
import { formatDateRange } from "@/lib/i18n/dateFormats";
import { NameField } from "./NameField";
import { RestLine } from "./RestLine";

interface OpenCycleProps {
  cycle: Cycle;
  onOpen: () => void;
}

/** The dates of a cycle. They open it. */
export function CycleDates({ cycle, onOpen }: OpenCycleProps) {
  const t = useTranslations("cycle");
  const locale = useLocale();
  const range = formatDateRange(...getCycleRange(cycle), locale);
  const label = t("open", { number: cycle.cycleNumber, range });

  return (
    <button type="button" className="cycle-dates" aria-label={label} title={label} onClick={onOpen}>
      <span>{range}</span>
      <ChevronIcon direction="right" />
    </button>
  );
}

/** Name, dates and rest week of a cycle, beside its days in the month and beside its weeks in the agenda. */
export function CycleHead({
  cycle,
  today,
  onOpen,
  onSelect,
  isRestInSight,
  children,
}: OpenCycleProps & { today: Date; onSelect: () => void; isRestInSight?: boolean; children?: ReactNode }) {
  const t = useTranslations("cycle");

  return (
    <div className="cycle-head">
      <h2 className="sr-only">{t("name", { number: cycle.cycleNumber })}</h2>
      <NameField cycleNumber={cycle.cycleNumber} isOver={isCycleOver(cycle, today)} onSelect={onSelect} />
      <CycleDates cycle={cycle} onOpen={onOpen} />
      <RestLine cycle={cycle} isWeekInSight={isRestInSight} />
      {children}
    </div>
  );
}
