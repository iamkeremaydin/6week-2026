"use client";

import { differenceInCalendarDays } from "date-fns";
import { useLocale, useTranslations } from "next-intl";
import type { Block } from "@/lib/calendar/types";
import { getLastDay, getWeekState } from "@/lib/calendar/weeks";
import { isSupportedYear } from "@/lib/calendar/years";
import { formatDate, formatDateRange } from "@/lib/i18n/dateFormats";

interface YearStatusProps {
  year: number;
  today: Date;
  blocks: Block[];
  onPlanYear?: (year: number) => void;
  onOpenCycle: (cycleNumber: number) => void;
}

/**
 * Today, as the way to the current cycle, and what comes next: a rest week, or after the last one the end of the year.
 * It never mentions a rest week of another year.
 */
export function YearStatus({ year, today, blocks, onPlanYear, onOpenCycle }: YearStatusProps) {
  const t = useTranslations("status");
  const locale = useLocale();

  const current = blocks.find((block) => getWeekState(block, today) === "current");
  const nextRest = blocks.find((block) => block.type === "rest" && block.start > today);
  const range = nextRest && formatDateRange(nextRest.start, getLastDay(nextRest), locale);

  if (!current) {
    const daysUntilStart = differenceInCalendarDays(blocks[0].start, today);
    return (
      <p className="plan-status">{daysUntilStart > 0 ? t("starts", { year, days: daysUntilStart }) : t("over", { year })}</p>
    );
  }

  const daysLeft = differenceInCalendarDays(getLastDay(blocks[blocks.length - 1]), today);

  return (
    <p className="plan-status">
      {t.rich("today", {
        date: formatDate(today, locale === "tr" ? "d MMMM" : "MMMM d", locale),
        // By its number, because the name already stands next to the line that marks today
        type: current.type,
        week: current.weekInCycle,
        cycle: current.cycleNumber,
        open: (text) => (
          <button type="button" className="text-button" onClick={() => onOpenCycle(current.cycleNumber)}>
            {text}
          </button>
        ),
      })}{" "}
      <span className="status-next">{range ? t("nextRest", { range }) : t("yearEnds", { year, days: daysLeft })}</span>
      {!range && onPlanYear && isSupportedYear(year + 1) && (
        <>
          {" "}
          <button type="button" className="text-button" onClick={() => onPlanYear(year + 1)}>
            {t("planYear", { year: year + 1 })}
          </button>
        </>
      )}
    </p>
  );
}
